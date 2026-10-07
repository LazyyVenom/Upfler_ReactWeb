import { create } from "zustand";
import { fetchHabitsOverview } from "@/features/analytics/services/analyticsApi";
import { getApiError } from "@/core/api/errors";
import type { HabitOverviewResponse } from "@/features/analytics/types/analytics";
import type { UserHabitProgress } from "@/features/habits/types/habits";

export interface HabitColorTheme {
  id: string;
  name: string;
  color: string;
  fillClass: string;
  bgLightClass: string;
  textClass: string;
  borderClass: string;
}

export const HABIT_PALETTE: HabitColorTheme[] = [
  {
    id: "indigo",
    name: "Indigo",
    color: "var(--ui-series-indigo)",
    fillClass: "bg-ui-series-indigo",
    bgLightClass: "bg-ui-series-indigo/12",
    textClass: "text-ui-series-indigo-text",
    borderClass: "border-ui-series-indigo/25",
  },
  {
    id: "emerald",
    name: "Emerald",
    color: "var(--ui-series-emerald)",
    fillClass: "bg-ui-series-emerald",
    bgLightClass: "bg-ui-series-emerald/12",
    textClass: "text-ui-series-emerald-text",
    borderClass: "border-ui-series-emerald/25",
  },
  {
    id: "amber",
    name: "Amber",
    color: "var(--ui-series-amber)",
    fillClass: "bg-ui-series-amber",
    bgLightClass: "bg-ui-series-amber/12",
    textClass: "text-ui-series-amber-text",
    borderClass: "border-ui-series-amber/25",
  },
  {
    id: "cyan",
    name: "Cyan",
    color: "var(--ui-series-cyan)",
    fillClass: "bg-ui-series-cyan",
    bgLightClass: "bg-ui-series-cyan/12",
    textClass: "text-ui-series-cyan-text",
    borderClass: "border-ui-series-cyan/25",
  },
  {
    id: "rose",
    name: "Rose",
    color: "var(--ui-series-rose)",
    fillClass: "bg-ui-series-rose",
    bgLightClass: "bg-ui-series-rose/12",
    textClass: "text-ui-series-rose-text",
    borderClass: "border-ui-series-rose/25",
  },
  {
    id: "violet",
    name: "Violet",
    color: "var(--ui-series-violet)",
    fillClass: "bg-ui-series-violet",
    bgLightClass: "bg-ui-series-violet/12",
    textClass: "text-ui-series-violet-text",
    borderClass: "border-ui-series-violet/25",
  },
  {
    id: "teal",
    name: "Teal",
    color: "var(--ui-series-teal)",
    fillClass: "bg-ui-series-teal",
    bgLightClass: "bg-ui-series-teal/12",
    textClass: "text-ui-series-teal-text",
    borderClass: "border-ui-series-teal/25",
  },
  {
    id: "coral",
    name: "Coral",
    color: "var(--ui-series-coral)",
    fillClass: "bg-ui-series-coral",
    bgLightClass: "bg-ui-series-coral/12",
    textClass: "text-ui-series-coral-text",
    borderClass: "border-ui-series-coral/25",
  },
];

export interface HabitDayLog {
  date: string;
  dayLabel: string;
  value: number;
  target: number;
  percentage: number;
  isCompleted: boolean;
  hasLog: boolean;
}

export interface MultiHabitRow {
  habit: UserHabitProgress;
  theme: HabitColorTheme;
  streak: number;
  consistencyRate: number;
  totalLogs: number;
  days: HabitDayLog[];
}

export interface DailySynergySummary {
  date: string;
  dayLabel: string;
  dayOfWeek: string;
  completedCount: number;
  totalHabits: number;
  percentage: number;
  isPerfectDay: boolean;
}

export interface MultiHabitAnalyticsData {
  rows: MultiHabitRow[];
  dailySynergy: DailySynergySummary[];
  overallTodayRate: number;
  todayCompletedCount: number;
  totalHabitsCount: number;
  totalStreakDays: number;
  topPerformerHabit: UserHabitProgress | null;
  atRiskHabits: UserHabitProgress[];
  dateRangeLabels: string[];
}

const OVERVIEW_DAYS = 10;

interface MultiHabitAnalyticsState {
  overview: HabitOverviewResponse | null;
  loading: boolean;
  error: string | null;
  fetchOverview: () => Promise<void>;
  computeAnalyticsData: (
    overview: HabitOverviewResponse | null,
  ) => MultiHabitAnalyticsData;
  clearOverview: () => void;
}

const EMPTY_DATA: MultiHabitAnalyticsData = {
  rows: [],
  dailySynergy: [],
  overallTodayRate: 0,
  todayCompletedCount: 0,
  totalHabitsCount: 0,
  totalStreakDays: 0,
  topPerformerHabit: null,
  atRiskHabits: [],
  dateRangeLabels: [],
};

function parseKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

let requestSeq = 0;

export const useMultiHabitAnalyticsStore = create<MultiHabitAnalyticsState>((set) => ({
  overview: null,
  loading: false,
  error: null,

  fetchOverview: async () => {
    const seq = ++requestSeq;
    set({ loading: true, error: null });
    try {
      const overview = await fetchHabitsOverview(OVERVIEW_DAYS);
      if (seq !== requestSeq) return;
      set({ overview, loading: false });
    } catch (err) {
      if (seq !== requestSeq) return;
      set({
        error: getApiError(err, "Failed to load habit analytics"),
        loading: false,
      });
    }
  },

  computeAnalyticsData: (overview) => {
    if (!overview || overview.habits.length === 0) return EMPTY_DATA;

    const rows: MultiHabitRow[] = overview.habits.map((oh, index) => {
      const theme = HABIT_PALETTE[index % HABIT_PALETTE.length];
      const target = oh.target_value || 1;
      const unit = oh.unit_abbreviation ?? "";
      const todayDay = oh.days[oh.days.length - 1];

      let completedDaysCount = 0;
      let loggedDaysCount = 0;

      const days: HabitDayLog[] = oh.days.map((d) => {
        const isCompleted = d.status === "COMPLETE";
        const hasLog = d.value > 0 || d.status !== "INCOMPLETE";
        if (isCompleted) completedDaysCount++;
        if (hasLog) loggedDaysCount++;

        return {
          date: d.date,
          dayLabel: parseKey(d.date).toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
          }),
          value: d.value,
          target,
          percentage: isCompleted
            ? 100
            : Math.min(100, Math.round((d.value / target) * 100)),
          isCompleted,
          hasLog,
        };
      });

      const habit: UserHabitProgress = {
        template_id: oh.template_id,
        name: oh.name,
        value: todayDay?.value ?? 0,
        streak: oh.streak,
        target_value: oh.target_value,
        unit_name: unit,
        unit_abbreviation: unit,
        min_value: 0,
        target_type: oh.target_type,
        publishing_type: null,
      };

      return {
        habit,
        theme,
        streak: oh.streak,
        consistencyRate:
          oh.days.length > 0
            ? Math.round((completedDaysCount / oh.days.length) * 100)
            : 0,
        totalLogs: loggedDaysCount,
        days,
      };
    });

    const dailySynergy: DailySynergySummary[] = overview.daily_summary.map((s) => {
      const d = parseKey(s.date);
      return {
        date: s.date,
        dayLabel: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        dayOfWeek: d.toLocaleDateString("en-US", { weekday: "narrow" }),
        completedCount: s.completed_count,
        totalHabits: s.total_habits,
        percentage: Math.round(s.percentage),
        isPerfectDay: s.completed_count === s.total_habits && s.total_habits > 0,
      };
    });

    const sortedByConsistency = [...rows].sort(
      (a, b) => b.consistencyRate - a.consistencyRate,
    );

    const atRiskHabits = rows
      .filter((r) => {
        const todayLog = r.days[r.days.length - 1];
        return r.streak > 0 && (!todayLog || !todayLog.isCompleted);
      })
      .map((r) => r.habit);

    return {
      rows,
      dailySynergy,
      overallTodayRate: Math.round(overview.today.rate * 100),
      todayCompletedCount: overview.today.completed,
      totalHabitsCount: overview.today.total,
      totalStreakDays: rows.reduce((sum, r) => sum + r.streak, 0),
      topPerformerHabit: sortedByConsistency[0]?.habit ?? null,
      atRiskHabits,
      dateRangeLabels: overview.daily_summary.map((s) =>
        parseKey(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      ),
    };
  },

  clearOverview: () => {
    requestSeq++;
    set({ overview: null, loading: false, error: null });
  },
}));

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
    color: "#5f6cd6",
    fillClass: "bg-[#5f6cd6]",
    bgLightClass: "bg-[#5f6cd6]/12",
    textClass: "text-[#505dc2] dark:text-[#808ce6]",
    borderClass: "border-[#5f6cd6]/25",
  },
  {
    id: "emerald",
    name: "Emerald",
    color: "#2db077",
    fillClass: "bg-[#2db077]",
    bgLightClass: "bg-[#2db077]/12",
    textClass: "text-[#238c5e] dark:text-[#3fc78c]",
    borderClass: "border-[#2db077]/25",
  },
  {
    id: "amber",
    name: "Amber",
    color: "#d68d29",
    fillClass: "bg-[#d68d29]",
    bgLightClass: "bg-[#d68d29]/12",
    textClass: "text-[#ad6e1a] dark:text-[#e8a548]",
    borderClass: "border-[#d68d29]/25",
  },
  {
    id: "cyan",
    name: "Cyan",
    color: "#27a0bb",
    fillClass: "bg-[#27a0bb]",
    bgLightClass: "bg-[#27a0bb]/12",
    textClass: "text-[#1b7e94] dark:text-[#45b7cf]",
    borderClass: "border-[#27a0bb]/25",
  },
  {
    id: "rose",
    name: "Rose",
    color: "#cf4c6d",
    fillClass: "bg-[#cf4c6d]",
    bgLightClass: "bg-[#cf4c6d]/12",
    textClass: "text-[#a83350] dark:text-[#e06b87]",
    borderClass: "border-[#cf4c6d]/25",
  },
  {
    id: "violet",
    name: "Violet",
    color: "#8a5ec9",
    fillClass: "bg-[#8a5ec9]",
    bgLightClass: "bg-[#8a5ec9]/12",
    textClass: "text-[#6c43a8] dark:text-[#a882e3]",
    borderClass: "border-[#8a5ec9]/25",
  },
  {
    id: "teal",
    name: "Teal",
    color: "#22998a",
    fillClass: "bg-[#22998a]",
    bgLightClass: "bg-[#22998a]/12",
    textClass: "text-[#18786c] dark:text-[#41b7a7]",
    borderClass: "border-[#22998a]/25",
  },
  {
    id: "coral",
    name: "Coral",
    color: "#cf6834",
    fillClass: "bg-[#cf6834]",
    bgLightClass: "bg-[#cf6834]/12",
    textClass: "text-[#a64e22] dark:text-[#e38554]",
    borderClass: "border-[#cf6834]/25",
  },
];

export interface HabitDayLog {
  date: string; // YYYY-MM-DD
  dayLabel: string; // "Mon 14"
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
  consistencyRate: number; // 0-100%
  totalLogs: number;
  days: HabitDayLog[];
}

export interface DailySynergySummary {
  date: string;
  dayLabel: string;
  dayOfWeek: string;
  completedCount: number;
  totalHabits: number;
  percentage: number; // 0-100%
  isPerfectDay: boolean; // all habits completed
}

export interface MultiHabitAnalyticsData {
  rows: MultiHabitRow[];
  dailySynergy: DailySynergySummary[];
  overallTodayRate: number; // e.g. 80%
  todayCompletedCount: number;
  totalHabitsCount: number;
  totalStreakDays: number;
  topPerformerHabit: UserHabitProgress | null;
  atRiskHabits: UserHabitProgress[];
  dateRangeLabels: string[];
}

export type MatrixWindow = "10";

interface MultiHabitAnalyticsState {
  overview: HabitOverviewResponse | null;
  loading: boolean;
  error: string | null;
  activeWindow: MatrixWindow;
  hiddenHabitIds: Set<string>;
  setActiveWindow: (window: MatrixWindow) => void;
  toggleHabitVisibility: (habitId: string) => void;
  fetchOverview: () => Promise<void>;
  clearOverview: () => void;
  computeAnalyticsData: (
    overview: HabitOverviewResponse | null,
  ) => MultiHabitAnalyticsData;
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

export const useMultiHabitAnalyticsStore = create<MultiHabitAnalyticsState>((set, get) => ({
  overview: null,
  loading: false,
  error: null,
  activeWindow: "10",
  hiddenHabitIds: new Set<string>(),

  clearOverview: () =>
    set({
      overview: null,
      loading: false,
      error: null,
      activeWindow: "10",
      hiddenHabitIds: new Set<string>(),
    }),

  setActiveWindow: (activeWindow) => {
    set({ activeWindow });
    get().fetchOverview();
  },

  toggleHabitVisibility: (habitId) => {
    set((state) => {
      const next = new Set(state.hiddenHabitIds);
      if (next.has(habitId)) {
        next.delete(habitId);
      } else {
        next.add(habitId);
      }
      return { hiddenHabitIds: next };
    });
  },

  fetchOverview: async () => {
    set({ loading: true, error: null });
    try {
      const overview = await fetchHabitsOverview(Number(get().activeWindow));
      set({ overview, loading: false });
    } catch (err) {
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
}));

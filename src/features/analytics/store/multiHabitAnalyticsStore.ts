import { create } from "zustand";
import { fetchHabitsOverview } from "@/features/analytics/services/analyticsApi";
import { getApiError } from "@/core/api/errors";
import type { HabitOverviewResponse } from "@/features/analytics/types/analytics";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import type { TargetTypeApi } from "@/core/api/types";
import { localDateKey } from "@/shared/utils/date";
import { registerUserScopedReset } from "@/core/session/userScope";

interface HabitColorTheme {
  color: string;
}

const HABIT_PALETTE: HabitColorTheme[] = [
  { color: "var(--ui-series-indigo)" },
  { color: "var(--ui-series-emerald)" },
  { color: "var(--ui-series-amber)" },
  { color: "var(--ui-series-cyan)" },
  { color: "var(--ui-series-rose)" },
  { color: "var(--ui-series-violet)" },
  { color: "var(--ui-series-teal)" },
  { color: "var(--ui-series-coral)" },
];

interface HabitDayLog {
  date: string;
  dayLabel: string;
  value: number;
  target: number;
  percentage: number;
  isCompleted: boolean;
  hasLog: boolean;
}

interface MultiHabitRow {
  habit: UserHabitProgress;
  theme: HabitColorTheme;
  streak: number;
  days: HabitDayLog[];
}

interface DailySynergySummary {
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
  pendingCount: number;
}

const OVERVIEW_DAYS = 10;

interface MultiHabitAnalyticsState {
  overview: HabitOverviewResponse | null;
  loading: boolean;
  error: string | null;
  fetchOverview: () => Promise<void>;
  clearOverview: () => void;
  computeAnalyticsData: (
    overview: HabitOverviewResponse | null,
    userHabits: UserHabitProgress[],
  ) => MultiHabitAnalyticsData;
}

const EMPTY_DATA: MultiHabitAnalyticsData = {
  rows: [],
  dailySynergy: [],
  overallTodayRate: 0,
  todayCompletedCount: 0,
  totalHabitsCount: 0,
  pendingCount: 0,
};

function parseKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

function periodStartKey(today: string, targetType: TargetTypeApi): string {
  const d = parseKey(today);
  if (targetType === "WEEKLY") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (targetType === "MONTHLY") d.setDate(1);
  return localDateKey(d);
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

  computeAnalyticsData: (overview, userHabits) => {
    if (!overview || overview.habits.length === 0) return EMPTY_DATA;

    const rows: MultiHabitRow[] = overview.habits.map((oh, index) => {
      const theme = HABIT_PALETTE[index % HABIT_PALETTE.length];
      const target = oh.target_value || 1;
      const unit = oh.unit_abbreviation ?? "";
      const periodStart = periodStartKey(overview.end_date, oh.target_type);
      const windowValue = oh.days
        .filter((d) => d.date >= periodStart)
        .reduce((sum, d) => sum + d.value, 0);
      const progress = userHabits.find((h) => h.template_id === oh.template_id);
      const periodValue =
        progress && progress.target_type === oh.target_type
          ? Math.max(progress.value, windowValue)
          : windowValue;

      const days: HabitDayLog[] = oh.days.map((d) => {
        const isCompleted = d.status === "COMPLETE";
        const hasLog = d.value > 0 || d.status !== "INCOMPLETE";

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
        value: periodValue,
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
        days,
      };
    });

    const totalHabits = rows.length;
    const dailySynergy: DailySynergySummary[] = overview.daily_summary.map((s) => {
      const d = parseKey(s.date);
      const completedCount = rows.filter(
        (row) => row.days.find((day) => day.date === s.date)?.isCompleted,
      ).length;
      return {
        date: s.date,
        dayLabel: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        dayOfWeek: d.toLocaleDateString("en-US", { weekday: "narrow" }),
        completedCount,
        totalHabits,
        percentage: totalHabits > 0 ? Math.round((100 * completedCount) / totalHabits) : 0,
        isPerfectDay: completedCount === totalHabits && totalHabits > 0,
      };
    });

    return {
      rows,
      dailySynergy,
      overallTodayRate: Math.round(overview.today.rate * 100),
      todayCompletedCount: overview.today.completed,
      totalHabitsCount: overview.today.total,
      pendingCount: Math.max(0, overview.today.total - overview.today.completed),
    };
  },

  clearOverview: () => {
    requestSeq++;
    set({ overview: null, loading: false, error: null });
  },
}));

registerUserScopedReset(() => useMultiHabitAnalyticsStore.getState().clearOverview());

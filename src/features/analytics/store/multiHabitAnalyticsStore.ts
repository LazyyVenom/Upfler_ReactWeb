import { create } from "zustand";
import { fetchHabitsOverview } from "@/features/analytics/services/analyticsApi";
import { getApiError } from "@/core/api/errors";
import type { HabitOverviewResponse } from "@/features/analytics/types/analytics";
import { registerUserScopedReset } from "@/core/session/userScope";

interface HabitDayLog {
  date: string;
  value: number;
  target: number;
  percentage: number;
  isCompleted: boolean;
  hasLog: boolean;
}

interface MultiHabitRow {
  habit: { template_id: string; name: string; unit: string };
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
}

const OVERVIEW_DAYS = 10;

interface MultiHabitAnalyticsState {
  overview: HabitOverviewResponse | null;
  loading: boolean;
  error: string | null;
  fetchOverview: () => Promise<void>;
  clearOverview: () => void;
  computeAnalyticsData: (overview: HabitOverviewResponse | null) => MultiHabitAnalyticsData;
}

const EMPTY_DATA: MultiHabitAnalyticsData = {
  rows: [],
  dailySynergy: [],
  overallTodayRate: 0,
  todayCompletedCount: 0,
  totalHabitsCount: 0,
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

    const rows: MultiHabitRow[] = overview.habits.map((oh) => {
      const target = oh.target_value || 1;

      const days: HabitDayLog[] = oh.days.map((d) => {
        const isCompleted = d.status === "COMPLETE";
        const hasLog = d.value > 0 || d.status !== "INCOMPLETE";

        return {
          date: d.date,
          value: d.value,
          target,
          percentage: isCompleted
            ? 100
            : Math.min(100, Math.round((d.value / target) * 100)),
          isCompleted,
          hasLog,
        };
      });

      return {
        habit: {
          template_id: oh.template_id,
          name: oh.name,
          unit: oh.unit_abbreviation ?? "",
        },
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
    };
  },

  clearOverview: () => {
    requestSeq++;
    set({ overview: null, loading: false, error: null });
  },
}));

registerUserScopedReset(() => useMultiHabitAnalyticsStore.getState().clearOverview());

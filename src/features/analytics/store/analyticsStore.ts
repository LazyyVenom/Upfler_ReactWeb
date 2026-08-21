import { create } from "zustand";
import { fetchHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { getApiError } from "@/core/api/errors";

interface AnalyticsPeriod {
  year: number;
  month: number | null;
}

interface AnalyticsState {
  selectedHabitId: string | null;
  stats: HabitStatsResponse | null;
  period: AnalyticsPeriod;
  loading: boolean;
  error: string | null;
  fetchStats: (habitId: string, year?: number, month?: number) => Promise<void>;
  selectHabit: (habitId: string) => void;
  setPeriod: (period: AnalyticsPeriod) => void;
  clearStats: () => void;
}

const currentYear = new Date().getFullYear();

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  selectedHabitId: null,
  stats: null,
  period: { year: currentYear, month: null },
  loading: false,
  error: null,

  fetchStats: async (habitId, year, month) => {
    set({ loading: true, error: null });
    try {
      const stats = await fetchHabitStats(habitId, year, month);
      set({ stats, loading: false });
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load habit stats"),
        loading: false,
      });
    }
  },

  selectHabit: (habitId) => {
    set({ selectedHabitId: habitId, stats: null });
    const { period } = get();
    get().fetchStats(
      habitId,
      period.year,
      period.month ?? undefined,
    );
  },

  setPeriod: (period) => {
    set({ period });
    const { selectedHabitId } = get();
    if (selectedHabitId) {
      get().fetchStats(
        selectedHabitId,
        period.year,
        period.month ?? undefined,
      );
    }
  },

  clearStats: () =>
    set({
      selectedHabitId: null,
      stats: null,
      period: { year: currentYear, month: null },
      loading: false,
      error: null,
    }),
}));

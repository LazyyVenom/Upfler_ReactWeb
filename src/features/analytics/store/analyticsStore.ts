import { create } from "zustand";
import { fetchHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { getApiError } from "@/core/api/errors";
import { registerUserScopedReset } from "@/core/session/userScope";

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
  fetchStats: () => Promise<void>;
  selectHabit: (habitId: string | null) => void;
  setPeriod: (period: AnalyticsPeriod) => void;
  clearStats: () => void;
}

const currentYear = new Date().getFullYear();

let requestSeq = 0;

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  selectedHabitId: null,
  stats: null,
  period: { year: currentYear, month: null },
  loading: false,
  error: null,

  fetchStats: async () => {
    const { selectedHabitId, period } = get();
    const seq = ++requestSeq;
    if (!selectedHabitId) {
      set({ stats: null, loading: false, error: null });
      return;
    }
    set({ loading: true, error: null });
    try {
      const stats = await fetchHabitStats(
        selectedHabitId,
        period.year,
        period.month ?? undefined,
      );
      if (seq !== requestSeq) return;
      set({ stats, loading: false });
    } catch (err) {
      if (seq !== requestSeq) return;
      set({
        error: getApiError(err, "Failed to load habit stats"),
        loading: false,
      });
    }
  },

  selectHabit: (habitId) => {
    set({ selectedHabitId: habitId, stats: null });
    void get().fetchStats();
  },

  setPeriod: (period) => {
    set({ period });
    void get().fetchStats();
  },

  clearStats: () => {
    requestSeq++;
    set({
      selectedHabitId: null,
      stats: null,
      period: { year: currentYear, month: null },
      loading: false,
      error: null,
    });
  },
}));

registerUserScopedReset(() => useAnalyticsStore.getState().clearStats());

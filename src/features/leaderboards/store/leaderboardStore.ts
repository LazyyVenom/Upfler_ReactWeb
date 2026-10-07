import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { fetchLeaderboardApi } from "../services/leaderboardsApi";
import type {
  LeaderboardCategory,
  LeaderboardPeriod,
  LeaderboardResponse,
  LeaderboardScope,
} from "../types/leaderboard";
import { registerUserScopedReset } from "@/core/session/userScope";

const PAGE_SIZE = 20;

interface LeaderboardState {
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  scope: LeaderboardScope;
  page: number;
  data: LeaderboardResponse | null;
  loading: boolean;
  error: string | null;
  setCategory: (category: LeaderboardCategory) => void;
  setPeriod: (period: LeaderboardPeriod) => void;
  setScope: (scope: LeaderboardScope) => void;
  fetchLeaderboard: () => Promise<void>;
  loadMore: () => Promise<void>;
  clearLeaderboard: () => void;
}

let requestId = 0;

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  category: "XP",
  period: "WEEK",
  scope: "GLOBAL",
  page: 1,
  data: null,
  loading: false,
  error: null,
  setCategory: (category) => {
    if (get().category === category) return;
    set({ category, page: 1 });
    void get().fetchLeaderboard();
  },
  setPeriod: (period) => {
    if (get().period === period) return;
    set({ period, page: 1 });
    void get().fetchLeaderboard();
  },
  setScope: (scope) => {
    if (get().scope === scope) return;
    set({ scope, page: 1 });
    void get().fetchLeaderboard();
  },
  fetchLeaderboard: async () => {
    const id = ++requestId;
    const { category, period, scope } = get();
    set({ loading: true, error: null, page: 1, data: null });
    try {
      const data = await fetchLeaderboardApi({
        category,
        period,
        scope,
        page: 1,
        size: PAGE_SIZE,
      });
      if (id !== requestId) return;
      set({ data, loading: false });
    } catch (err) {
      if (id !== requestId) return;
      set({
        loading: false,
        error: getApiError(err, "Failed to load leaderboard"),
      });
    }
  },
  loadMore: async () => {
    const { category, period, scope, page, data, loading } = get();
    if (loading || !data || data.items.length >= data.total) return;
    const id = ++requestId;
    set({ loading: true, error: null });
    try {
      const next = await fetchLeaderboardApi({
        category,
        period,
        scope,
        page: page + 1,
        size: PAGE_SIZE,
      });
      if (id !== requestId) return;
      set({
        data: { ...next, items: [...data.items, ...next.items] },
        page: page + 1,
        loading: false,
      });
    } catch (err) {
      if (id !== requestId) return;
      set({
        loading: false,
        error: getApiError(err, "Failed to load leaderboard"),
      });
    }
  },
  clearLeaderboard: () => {
    requestId++;
    set({
      category: "XP",
      period: "WEEK",
      scope: "GLOBAL",
      page: 1,
      data: null,
      loading: false,
      error: null,
    });
  },
}));

registerUserScopedReset(() => useLeaderboardStore.getState().clearLeaderboard());

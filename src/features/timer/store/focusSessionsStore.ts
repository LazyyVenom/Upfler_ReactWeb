import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { localDateKey } from "@/shared/utils/date";
import { announceRewards } from "@/features/gamification/store/rewardStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import {
  deleteFocusSession,
  getFocusSettings,
  getFocusStats,
  listFocusSessions,
  postFocusSession,
  putFocusSettings,
} from "../services/focusApi";
import type {
  FocusSessionCreate,
  FocusSessionResponse,
  FocusSettings,
  FocusStatsResponse,
} from "../types/focus";

interface FocusSessionsState {
  sessions: FocusSessionResponse[];
  todayStats: FocusStatsResponse | null;
  settings: FocusSettings | null;
  pending: FocusSessionCreate[];
  loading: boolean;
  error: string | null;

  fetchSessions: () => Promise<void>;
  fetchTodayStats: () => Promise<void>;
  fetchSettings: () => Promise<void>;
  saveSettings: (partial: Partial<FocusSettings>) => Promise<void>;
  recordSession: (
    input: FocusSessionCreate,
  ) => Promise<FocusSessionResponse | null>;
  retryPending: () => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
}

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focus_minutes: 25,
  short_break_minutes: 5,
  long_break_minutes: 15,
  long_break_interval: 4,
  auto_log: true,
  default_template_id: null,
};

export const useFocusSessionsStore = create<FocusSessionsState>((set, get) => ({
  sessions: [],
  todayStats: null,
  settings: null,
  pending: [],
  loading: false,
  error: null,

  fetchSessions: async () => {
    set({ loading: true, error: null });
    await get().retryPending();
    try {
      const sessions = await listFocusSessions({ limit: 100 });
      set({ sessions, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: getApiError(err, "Failed to load sessions"),
      });
    }
  },

  fetchTodayStats: async () => {
    try {
      const today = localDateKey();
      const todayStats = await getFocusStats({
        from_date: today,
        to_date: today,
      });
      set({ todayStats });
    } catch (err) {
      set({ error: getApiError(err, "Failed to load stats") });
    }
  },

  fetchSettings: async () => {
    try {
      const settings = await getFocusSettings();
      set({ settings });
    } catch (err) {
      set({ error: getApiError(err, "Failed to load settings") });
    }
  },

  saveSettings: async (partial) => {
    const previous = get().settings;
    const merged: FocusSettings = {
      ...DEFAULT_FOCUS_SETTINGS,
      ...previous,
      ...partial,
    };
    set({ settings: merged });
    try {
      const saved = await putFocusSettings(merged);
      set({ settings: saved });
    } catch (err) {
      set({
        settings: previous,
        error: getApiError(err, "Failed to save settings"),
      });
    }
  },

  recordSession: async (input) => {
    try {
      const res = await postFocusSession(input);
      set((state) => ({
        sessions: [
          res,
          ...state.sessions.filter((s) => s.id !== res.id),
        ],
        pending: state.pending.filter(
          (p) => p.client_session_id !== input.client_session_id,
        ),
      }));
      void get().fetchTodayStats();
      announceRewards(res.rewards);
      if (res.habit_log_id) {
        void useUserHabitDataStore.getState().fetchUserHabit();
      }
      return res;
    } catch (err) {
      set((state) => ({
        pending: state.pending.some(
          (p) => p.client_session_id === input.client_session_id,
        )
          ? state.pending
          : [...state.pending, input],
        error: getApiError(err, "Failed to save session"),
      }));
      return null;
    }
  },

  retryPending: async () => {
    const queue = get().pending;
    for (const input of queue) {
      await get().recordSession(input);
    }
  },

  deleteSession: async (id) => {
    try {
      await deleteFocusSession(id, true);
      set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== id),
      }));
      void get().fetchTodayStats();
      void useUserHabitDataStore.getState().fetchUserHabit();
    } catch (err) {
      set({ error: getApiError(err, "Failed to delete session") });
    }
  },
}));

export default useFocusSessionsStore;

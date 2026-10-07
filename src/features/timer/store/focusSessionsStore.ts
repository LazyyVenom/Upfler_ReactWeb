import { createElement } from "react";
import axios from "axios";
import { FaExclamationTriangle } from "react-icons/fa";
import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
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
  clearFocusSessions: () => void;
}

function notifyFailure(text: string) {
  useToastStore.getState().push({
    icon: createElement(FaExclamationTriangle, { size: 12 }),
    text,
  });
}

function isPermanentFailure(err: unknown): boolean {
  if (!axios.isAxiosError(err) || !err.response) return false;
  const status = err.response.status;
  return status >= 400 && status < 500 && status !== 408 && status !== 429;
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

  clearFocusSessions: () =>
    set({
      sessions: [],
      todayStats: null,
      settings: null,
      pending: [],
      loading: false,
      error: null,
    }),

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
    if (!get().settings) await get().fetchSettings();
    const previous = get().settings;
    if (!previous) {
      notifyFailure("Failed to save settings");
      return;
    }
    const merged: FocusSettings = { ...previous, ...partial };
    set({ settings: merged });
    try {
      const saved = await putFocusSettings(merged);
      set({ settings: saved });
    } catch (err) {
      set({
        settings: previous,
        error: getApiError(err, "Failed to save settings"),
      });
      notifyFailure("Failed to save settings");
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
      if (axios.isCancel(err)) return null;
      const permanent = isPermanentFailure(err);
      set((state) => {
        const rest = state.pending.filter(
          (p) => p.client_session_id !== input.client_session_id,
        );
        return {
          pending: permanent ? rest : [...rest, input],
          error: getApiError(err, "Failed to save session"),
        };
      });
      notifyFailure("Failed to save session");
      return null;
    }
  },

  retryPending: async () => {
    const queue = get().pending;
    for (const input of queue) {
      const stillPending = get().pending.some(
        (p) => p.client_session_id === input.client_session_id,
      );
      if (!stillPending) continue;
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
      notifyFailure("Failed to delete session");
    }
  },
}));

export default useFocusSessionsStore;

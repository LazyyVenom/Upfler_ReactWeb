import { create } from "zustand";
import api, { endpoints, resetAuthState } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { useAccentStore } from "@/shared/store/accentStore";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import { useGoalsStore } from "@/features/goals/store/goalsStore";
import { useTemplateDataStore } from "@/features/habits/store/habitTemplateStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useTreasureStore } from "@/features/treasure/store/treasureStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { usePetStore } from "@/features/pets/store/petStore";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { useTemplateBookmarksStore } from "@/features/social/store/templateBookmarksStore";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import { useLeaderboardStore } from "@/features/leaderboards/store/leaderboardStore";
import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { useCustomProgressStore } from "@/features/analytics/store/customProgressStore";
import { useCustomUnitsStore } from "@/features/analytics/store/customUnitsStore";
import { useFocusSessionsStore } from "@/features/timer/store/focusSessionsStore";
import { useTimerStore } from "@/features/timer/store/timerStore";
import { useStopwatchStore } from "@/features/timer/store/stopwatchStore";
import { clearStoredAvatarConfig } from "@/features/avatar/utils/avatarUtils";

interface AuthState {
  accessToken: string | null;
  loading: boolean;
  error: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  setAccessToken: (token: string) => void;
  applyTokens: (accessToken: string, refreshToken: string) => void;
  expireSession: (message: string) => void;
  syncFromStorage: () => void;
}

interface RegisterData {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
}

function clearUserScopedStores() {
  useTasksStore.getState().clearTasks();
  useGoalsStore.getState().clearGoals();
  useTemplateDataStore.getState().clearTemplates();
  useUserDataStore.getState().clearUserData();
  useUserHabitDataStore.getState().clearUserHabit();
  useXpDataStore.getState().clearXpData();
  useTreasureStore.getState().clearTreasure();
  usePetStore.getState().clearPets();
  useSocialFeedStore.getState().clearFeed();
  useTemplateBookmarksStore.getState().clear();
  useNotificationsStore.getState().clearNotifications();
  useLearningsStore.getState().clearLearnings();
  useLeaderboardStore.getState().clearLeaderboard();
  useAnalyticsStore.getState().clearStats();
  useMultiHabitAnalyticsStore.getState().clearOverview();
  useCustomProgressStore.getState().clearProgress();
  useCustomUnitsStore.getState().clearUnits();
  useFocusSessionsStore.getState().clearFocusSessions();
  useTimerStore.getState().clearTimer();
  useStopwatchStore.getState().clearStopwatch();
}

function clearDeviceUserState() {
  useAccentStore.getState().resetAccent();
  clearStoredAvatarConfig();
}

function tokenUserId(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const id = (JSON.parse(json) as { id?: unknown }).id;
    return typeof id === "string" ? id : null;
  } catch {
    return null;
  }
}

function storeTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: localStorage.getItem("access_token"),
  loading: false,
  error: null,

  login: async (identifier, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.login, {
        identifier,
        password,
      });
      storeTokens(res.data.access_token, res.data.refresh_token);
      set({ accessToken: res.data.access_token, error: null });
    } catch (err) {
      set({
        error: getApiError(err, "Login failed"),
      });
    } finally {
      set({ loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.register, data);
      storeTokens(res.data.access_token, res.data.refresh_token);
      set({ accessToken: res.data.access_token, error: null });
    } catch (err) {
      set({
        error: getApiError(err, "Registration failed"),
      });
    } finally {
      set({
        loading: false,
      });
    }
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    resetAuthState();
    set({ accessToken: null, error: null });
    clearUserScopedStores();
    clearDeviceUserState();
  },

  clearError: () => set({ error: null }),

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  applyTokens: (accessToken, refreshToken) => {
    storeTokens(accessToken, refreshToken);
    set({ accessToken, error: null });
  },

  expireSession: (message) => {
    get().logout();
    set({ error: message });
  },

  syncFromStorage: () => {
    const stored = localStorage.getItem("access_token");
    const current = get().accessToken;
    if (stored === current) return;
    const sameUser =
      stored !== null &&
      current !== null &&
      tokenUserId(stored) !== null &&
      tokenUserId(stored) === tokenUserId(current);
    if (!sameUser) {
      resetAuthState();
      clearUserScopedStores();
      clearDeviceUserState();
    }
    set({ accessToken: stored, error: null });
  },
}));

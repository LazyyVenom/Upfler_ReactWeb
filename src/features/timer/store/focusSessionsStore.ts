import { track } from "@/lib/analytics";
import { createElement } from "react";
import { isCancel, isHttpError } from "@/core/api/http";
import { FaExclamationTriangle } from "react-icons/fa";
import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import {
  announceRewards,
  announceRewardsAndSyncXp,
} from "@/features/gamification/store/rewardStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { usePetStore } from "@/features/pets/store/petStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { shiftDateKey } from "@/shared/utils/date";
import { profileDateKey } from "@/features/profile/utils/profileDate";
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
  FocusStats,
} from "../types/focus";
import { registerUserScopedReset } from "@/core/session/userScope";

interface FocusSessionsState {
  sessions: FocusSessionResponse[];
  settings: FocusSettings | null;
  stats: FocusStats | null;
  pending: FocusSessionCreate[];
  loading: boolean;
  sessionsError: string | null;
  statsLoading: boolean;
  statsError: string | null;

  fetchSessions: () => Promise<void>;
  fetchSettings: () => Promise<void>;
  fetchStats: () => Promise<void>;
  saveSettings: (partial: Partial<FocusSettings>) => Promise<void>;
  recordSession: (
    input: FocusSessionCreate,
  ) => Promise<FocusSessionResponse | null>;
  retryPending: () => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  clearFocusSessions: () => void;
}

const PENDING_KEY = "upfler-focus-pending";
const MAX_SESSION_AGE_MS = 48 * 60 * 60 * 1000;

function notifyFailure(text: string) {
  useToastStore.getState().push({
    icon: createElement(FaExclamationTriangle, { size: 12 }),
    text,
  });
}

function isPermanentFailure(err: unknown): boolean {
  if (!isHttpError(err) || !err.response) return false;
  const status = err.response.status;
  return status >= 400 && status < 500 && status !== 408 && status !== 429;
}

function isNotFound(err: unknown): boolean {
  return isHttpError(err) && err.response?.status === 404;
}

export function ownedHabitId(id: string | null | undefined): string | null {
  if (!id) return null;
  const { loaded, error, user_habits } = useUserHabitDataStore.getState();
  if (loaded && !error && !user_habits.some((h) => h.template_id === id)) {
    return null;
  }
  return id;
}

function withoutStaleHabit(input: FocusSessionCreate): FocusSessionCreate {
  if (!input.template_id || ownedHabitId(input.template_id)) return input;
  return { ...input, template_id: null, log_to_habit: false };
}

function isExpired(input: FocusSessionCreate): boolean {
  return Date.now() - new Date(input.ended_at).getTime() > MAX_SESSION_AGE_MS;
}

function loadPending(): FocusSessionCreate[] {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? (parsed as FocusSessionCreate[]).filter((p) => !isExpired(p))
      : [];
  } catch {
    return [];
  }
}

function savePending(pending: FocusSessionCreate[]) {
  try {
    if (pending.length === 0) localStorage.removeItem(PENDING_KEY);
    else localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  } catch {
    return;
  }
}

export const STATS_DAYS = 7;

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focus_minutes: 25,
  short_break_minutes: 5,
  long_break_minutes: 15,
  long_break_interval: 4,
  auto_log: true,
  default_template_id: null,
};

let epoch = 0;
let settingsSeq = 0;
let statsSeq = 0;
let retrying = false;
const inFlight = new Set<string>();

function withPending(
  pending: FocusSessionCreate[],
  input: FocusSessionCreate,
): FocusSessionCreate[] {
  return [
    ...pending.filter((p) => p.client_session_id !== input.client_session_id),
    input,
  ];
}

async function submitSession(
  original: FocusSessionCreate,
  silent: boolean,
): Promise<FocusSessionResponse | null> {
  const startEpoch = epoch;
  const store = useFocusSessionsStore;
  const input = withoutStaleHabit(original);
  store.setState((state) => ({ pending: withPending(state.pending, input) }));
  inFlight.add(input.client_session_id);
  try {
    const res = await postFocusSession(input);
    if (startEpoch !== epoch) return null;
    store.setState((state) => ({
      sessions: [res, ...state.sessions.filter((s) => s.id !== res.id)],
      pending: state.pending.filter(
        (p) => p.client_session_id !== input.client_session_id,
      ),
    }));
    void store.getState().fetchStats();
    track("focus_session_completed", {
      mode: res.kind === "STOPWATCH" ? "stopwatch" : "timer",
      duration_min: Math.round(res.duration_seconds / 60),
      early_stop: res.kind === "TIMER" && !res.completed,
      has_habit: !!res.template_id,
    });
    if (res.habit_log_id) {
      announceRewardsAndSyncXp(res.rewards);
      void useUserHabitDataStore.getState().fetchUserHabit();
    } else {
      announceRewards(res.rewards);
    }
    return res;
  } catch (err) {
    if (startEpoch !== epoch || isCancel(err)) return null;
    if (isNotFound(err) && input.template_id) {
      return submitSession(
        { ...input, template_id: null, log_to_habit: false },
        silent,
      );
    }
    const drop = isPermanentFailure(err) || isExpired(input);
    if (drop) {
      store.setState((state) => ({
        pending: state.pending.filter(
          (p) => p.client_session_id !== input.client_session_id,
        ),
      }));
    }
    if (!silent) notifyFailure("Failed to save session");
    return null;
  } finally {
    inFlight.delete(input.client_session_id);
  }
}

export const useFocusSessionsStore = create<FocusSessionsState>((set, get) => ({
  sessions: [],
  settings: null,
  stats: null,
  pending: loadPending(),
  loading: false,
  sessionsError: null,
  statsLoading: false,
  statsError: null,

  fetchSessions: async () => {
    const startEpoch = epoch;
    set({ loading: true, sessionsError: null });
    await get().retryPending();
    try {
      const sessions = await listFocusSessions({ limit: 100 });
      if (startEpoch !== epoch) return;
      set({ sessions, loading: false });
    } catch (err) {
      if (startEpoch !== epoch) return;
      set({
        loading: false,
        sessionsError: getApiError(err, "Failed to load sessions"),
      });
    }
  },

  fetchSettings: async () => {
    const startEpoch = epoch;
    try {
      const settings = await getFocusSettings();
      if (startEpoch !== epoch) return;
      set({ settings });
    } catch {
      return;
    }
  },

  fetchStats: async () => {
    const startEpoch = epoch;
    const seq = ++statsSeq;
    const today = profileDateKey();
    set({ statsLoading: true, statsError: null });
    try {
      const stats = await getFocusStats({
        from_date: shiftDateKey(today, 1 - STATS_DAYS),
        to_date: today,
      });
      if (startEpoch !== epoch || seq !== statsSeq) return;
      set({ stats, statsLoading: false });
    } catch (err) {
      if (startEpoch !== epoch || seq !== statsSeq) return;
      set({
        statsLoading: false,
        statsError: getApiError(err, "Failed to load focus stats"),
      });
    }
  },

  saveSettings: async (partial) => {
    const startEpoch = epoch;
    if (!get().settings) await get().fetchSettings();
    if (startEpoch !== epoch) return;
    const previous = get().settings;
    if (!previous) {
      notifyFailure("Failed to save settings");
      return;
    }
    const seq = ++settingsSeq;
    const next = { ...previous, ...partial };
    const merged: FocusSettings = {
      ...next,
      default_template_id: ownedHabitId(next.default_template_id),
    };
    set({ settings: merged });
    try {
      const saved = await putFocusSettings(merged).catch((err: unknown) => {
        if (!isNotFound(err) || !merged.default_template_id) throw err;
        return putFocusSettings({ ...merged, default_template_id: null });
      });
      if (startEpoch !== epoch) return;
      if (
        saved.default_template_id &&
        saved.default_template_id !== previous.default_template_id
      ) {
        track("habit_attached", {
          surface: "focus",
          template_id: saved.default_template_id,
        });
      }
      if (seq !== settingsSeq) return;
      set({ settings: saved });
    } catch {
      if (startEpoch !== epoch || seq !== settingsSeq) return;
      set({ settings: previous });
      notifyFailure("Failed to save settings");
    }
  },

  recordSession: (input) => submitSession(input, false),

  retryPending: async () => {
    if (retrying) return;
    retrying = true;
    try {
      const queue = get().pending;
      const live = queue.filter((p) => !isExpired(p));
      if (live.length !== queue.length) set({ pending: live });
      for (const input of live) {
        if (inFlight.has(input.client_session_id)) continue;
        await submitSession(input, true);
      }
    } finally {
      retrying = false;
    }
  },

  deleteSession: async (id) => {
    try {
      await deleteFocusSession(id, true);
      set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== id),
      }));
      void get().fetchStats();
      void useUserHabitDataStore.getState().fetchUserHabit();
      void useXpDataStore.getState().fetchXpData();
      void usePetStore.getState().fetchPets();
    } catch {
      notifyFailure("Failed to delete session");
    }
  },

  clearFocusSessions: () => {
    epoch++;
    settingsSeq++;
    statsSeq++;
    savePending([]);
    set({
      sessions: [],
      settings: null,
      stats: null,
      pending: [],
      loading: false,
      sessionsError: null,
      statsLoading: false,
      statsError: null,
    });
  },
}));

useFocusSessionsStore.subscribe((state, prev) => {
  if (state.pending !== prev.pending) savePending(state.pending);
});

registerUserScopedReset(() => useFocusSessionsStore.getState().clearFocusSessions());

export default useFocusSessionsStore;

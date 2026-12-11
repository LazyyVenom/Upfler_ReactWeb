import { create } from "zustand";
import type { SessionCelebration } from "../types/focus";
import { buildCelebration } from "../utils/celebration";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { ownedHabitId, useFocusSessionsStore } from "./focusSessionsStore";
import { registerUserScopedReset } from "@/core/session/userScope";
import { track } from "@/lib/analytics";

interface PersistedStopwatch {
  elapsedMs: number;
  isRunning: boolean;
  startTime: number | null;
  pausedAt: number | null;
  selectedHabitId: string | null;
  clientSessionId: string | null;
}

interface StopwatchState extends PersistedStopwatch {
  elapsedSeconds: number;
  lastCelebration: SessionCelebration | null;

  start: () => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
  selectHabit: (habitId: string | null) => void;
  logAndReset: () => Promise<void>;
  dismissCelebration: () => void;
  clearStopwatch: () => void;
}

const STORAGE_KEY = "upfler-focus-stopwatch";
const TICK_MS = 500;
export const MIN_RECORD_SECONDS = 10;

const cleared = {
  elapsedMs: 0,
  elapsedSeconds: 0,
  isRunning: false,
  startTime: null,
  pausedAt: null,
  clientSessionId: null,
};

function loadStopwatch(): PersistedStopwatch & { elapsedSeconds: number } {
  const fallback = { ...cleared, selectedHabitId: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = { ...fallback, ...(JSON.parse(raw) as Partial<PersistedStopwatch>) };
    if (parsed.isRunning && !parsed.startTime) return fallback;
    const ms = parsed.isRunning && parsed.startTime
      ? Date.now() - parsed.startTime
      : parsed.elapsedMs;
    return { ...parsed, elapsedSeconds: Math.max(0, Math.floor(ms / 1000)) };
  } catch {
    return fallback;
  }
}

function currentElapsedMs(state: PersistedStopwatch): number {
  if (state.isRunning && state.startTime) {
    return Math.max(0, Date.now() - state.startTime);
  }
  return state.elapsedMs;
}

let ticker: ReturnType<typeof setInterval> | null = null;

function startTicker() {
  if (ticker) return;
  ticker = setInterval(() => useStopwatchStore.getState().tick(), TICK_MS);
}

function stopTicker() {
  if (!ticker) return;
  clearInterval(ticker);
  ticker = null;
}

function takeSession(get: () => StopwatchState) {
  const state = get();
  const elapsedSeconds = Math.floor(currentElapsedMs(state) / 1000);
  return {
    elapsedSeconds,
    endedAt: state.isRunning ? Date.now() : (state.pausedAt ?? Date.now()),
    selectedHabitId: state.selectedHabitId,
    clientSessionId: state.clientSessionId,
  };
}

function recordStopwatch(
  elapsedSeconds: number,
  endedAt: number,
  templateId: string | null,
  clientSessionId: string,
  logToHabit: boolean,
) {
  return useFocusSessionsStore.getState().recordSession({
    kind: "STOPWATCH",
    mode: "FOCUS",
    template_id: templateId,
    duration_seconds: elapsedSeconds,
    started_at: new Date(endedAt - elapsedSeconds * 1000).toISOString(),
    ended_at: new Date(endedAt).toISOString(),
    completed: true,
    log_to_habit: logToHabit,
    client_session_id: clientSessionId,
  });
}

export const useStopwatchStore = create<StopwatchState>((set, get) => ({
  ...loadStopwatch(),
  lastCelebration: null,

  start: () => {
    const { isRunning, elapsedMs, clientSessionId, selectedHabitId } = get();
    if (isRunning) return;
    set({
      isRunning: true,
      startTime: Date.now() - elapsedMs,
      pausedAt: null,
      clientSessionId: clientSessionId ?? crypto.randomUUID(),
    });
    if (!clientSessionId) {
      track("focus_session_started", { mode: "stopwatch", has_habit: !!selectedHabitId });
    }
  },

  pause: () => {
    const state = get();
    if (!state.isRunning) return;
    const elapsedMs = currentElapsedMs(state);
    set({
      isRunning: false,
      startTime: null,
      pausedAt: Date.now(),
      elapsedMs,
      elapsedSeconds: Math.floor(elapsedMs / 1000),
    });
  },

  reset: () => {
    const { elapsedSeconds, endedAt, selectedHabitId, clientSessionId } = takeSession(get);
    set({ ...cleared });
    if (elapsedSeconds >= MIN_RECORD_SECONDS && clientSessionId) {
      void recordStopwatch(elapsedSeconds, endedAt, selectedHabitId, clientSessionId, false);
    }
  },

  tick: () => {
    const state = get();
    if (!state.isRunning || !state.startTime) return;
    const elapsedSeconds = Math.floor(currentElapsedMs(state) / 1000);
    if (elapsedSeconds !== state.elapsedSeconds) set({ elapsedSeconds });
  },

  selectHabit: (habitId: string | null) => {
    set({ selectedHabitId: habitId });
  },

  logAndReset: async () => {
    const { elapsedSeconds, endedAt, selectedHabitId, clientSessionId } = takeSession(get);
    set({ ...cleared });
    if (elapsedSeconds < MIN_RECORD_SECONDS || !clientSessionId) return;
    const res = await recordStopwatch(
      elapsedSeconds,
      endedAt,
      selectedHabitId,
      clientSessionId,
      !!selectedHabitId,
    );
    if (!res) return;
    const celebration = buildCelebration(res);
    if (celebration) set({ lastCelebration: celebration });
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },

  clearStopwatch: () => {
    stopTicker();
    set({ ...cleared, selectedHabitId: null, lastCelebration: null });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      return;
    }
  },
}));

useStopwatchStore.subscribe((state, prev) => {
  if (state.isRunning !== prev.isRunning) {
    if (state.isRunning) startTicker();
    else stopTicker();
  }
  if (
    state.isRunning === prev.isRunning &&
    state.elapsedMs === prev.elapsedMs &&
    state.pausedAt === prev.pausedAt &&
    state.clientSessionId === prev.clientSessionId &&
    state.selectedHabitId === prev.selectedHabitId
  ) {
    return;
  }
  try {
    if (!state.clientSessionId) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const snapshot: PersistedStopwatch = {
      elapsedMs: state.elapsedMs,
      isRunning: state.isRunning,
      startTime: state.startTime,
      pausedAt: state.pausedAt,
      selectedHabitId: state.selectedHabitId,
      clientSessionId: state.clientSessionId,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    return;
  }
});

if (useStopwatchStore.getState().isRunning) startTicker();

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  if (event.newValue === null) {
    useStopwatchStore.setState({ ...cleared });
    return;
  }
  useStopwatchStore.setState(loadStopwatch());
});

useUserHabitDataStore.subscribe((state, prev) => {
  if (state.user_habits === prev.user_habits) return;
  const { selectedHabitId, selectHabit } = useStopwatchStore.getState();
  if (selectedHabitId && !ownedHabitId(selectedHabitId)) selectHabit(null);
});

registerUserScopedReset(() => useStopwatchStore.getState().clearStopwatch());

export default useStopwatchStore;

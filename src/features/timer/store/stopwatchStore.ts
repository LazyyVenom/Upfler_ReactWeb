import { create } from "zustand";
import type { SessionCelebration } from "../types/focus";
import { buildCelebration } from "../utils/celebration";
import { useFocusSessionsStore } from "./focusSessionsStore";

interface StopwatchState {
  elapsedSeconds: number;
  isRunning: boolean;
  startTime: number | null;
  selectedHabitId: string | null;
  lastCelebration: SessionCelebration | null;
  sessionStartedAt: string | null;
  clientSessionId: string | null;

  start: () => void;
  pause: () => void;
  reset: (recordToHistory?: boolean) => void;
  tick: () => void;
  selectHabit: (habitId: string | null) => void;
  logAndReset: () => Promise<void>;
  dismissCelebration: () => void;
  clearStopwatch: () => void;
}

const MIN_RECORD_SECONDS = 10;

const cleared = {
  elapsedSeconds: 0,
  isRunning: false,
  startTime: null,
  sessionStartedAt: null,
  clientSessionId: null,
};

export const useStopwatchStore = create<StopwatchState>((set, get) => ({
  ...cleared,
  selectedHabitId: null,
  lastCelebration: null,

  clearStopwatch: () =>
    set({ ...cleared, selectedHabitId: null, lastCelebration: null }),

  start: () => {
    const { isRunning, elapsedSeconds, sessionStartedAt } = get();
    if (isRunning) return;
    set({
      isRunning: true,
      startTime: Date.now() - elapsedSeconds * 1000,
      ...(sessionStartedAt
        ? {}
        : {
            sessionStartedAt: new Date().toISOString(),
            clientSessionId: crypto.randomUUID(),
          }),
    });
  },

  pause: () => {
    set({ isRunning: false, startTime: null });
  },

  reset: (recordToHistory: boolean = true) => {
    const {
      elapsedSeconds,
      selectedHabitId,
      sessionStartedAt,
      clientSessionId,
    } = get();
    set({ ...cleared });
    if (
      recordToHistory &&
      elapsedSeconds >= MIN_RECORD_SECONDS &&
      sessionStartedAt &&
      clientSessionId
    ) {
      void useFocusSessionsStore.getState().recordSession({
        kind: "STOPWATCH",
        mode: "FOCUS",
        template_id: selectedHabitId,
        duration_seconds: elapsedSeconds,
        started_at: sessionStartedAt,
        ended_at: new Date().toISOString(),
        completed: true,
        log_to_habit: false,
        client_session_id: clientSessionId,
      });
    }
  },

  tick: () => {
    const { isRunning, startTime } = get();
    if (!isRunning || !startTime) return;
    const elapsed = Math.max(0, Math.floor((Date.now() - startTime) / 1000));
    set({ elapsedSeconds: elapsed });
  },

  selectHabit: (habitId: string | null) => {
    set({ selectedHabitId: habitId });
  },

  logAndReset: async () => {
    const {
      selectedHabitId,
      elapsedSeconds,
      sessionStartedAt,
      clientSessionId,
    } = get();
    set({ ...cleared });
    if (
      elapsedSeconds < MIN_RECORD_SECONDS ||
      !sessionStartedAt ||
      !clientSessionId
    ) {
      return;
    }
    const res = await useFocusSessionsStore.getState().recordSession({
      kind: "STOPWATCH",
      mode: "FOCUS",
      template_id: selectedHabitId,
      duration_seconds: elapsedSeconds,
      started_at: sessionStartedAt,
      ended_at: new Date().toISOString(),
      completed: true,
      log_to_habit: !!selectedHabitId,
      client_session_id: clientSessionId,
    });
    if (!res) return;
    const celebration = buildCelebration(res);
    if (celebration) set({ lastCelebration: celebration });
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },
}));

export default useStopwatchStore;

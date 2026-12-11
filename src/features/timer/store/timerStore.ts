import { create } from "zustand";
import type { SessionCelebration } from "../types/focus";
import { buildCelebration } from "../utils/celebration";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import {
  DEFAULT_FOCUS_SETTINGS,
  ownedHabitId,
  useFocusSessionsStore,
} from "./focusSessionsStore";
import { registerUserScopedReset } from "@/core/session/userScope";
import { track } from "@/lib/analytics";

type TimerMode = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";

interface PersistedTimer {
  mode: TimerMode;
  durationMinutes: number;
  timeLeftSeconds: number;
  isRunning: boolean;
  targetEndTime: number | null;
  pausedAt: number | null;
  sessionsCompleted: number;
  sessionStartedAt: string | null;
  clientSessionId: string | null;
  selectedHabitId: string | null;
  autoLogOnComplete: boolean;
}

interface TimerState extends PersistedTimer {
  lastCelebration: SessionCelebration | null;
  lastCompletedAt: number | null;

  start: () => void;
  pause: () => void;
  endSession: () => Promise<void>;
  skipBreak: () => void;
  tick: () => void;
  setCustomMinutes: (minutes: number) => void;
  selectHabit: (habitId: string | null) => void;
  dismissCelebration: () => void;
  clearTimer: () => void;
}

const STORAGE_KEY = "upfler-focus-timer";
const TICK_MS = 500;
export const MIN_RECORD_SECONDS = 10;

const initialTimer: PersistedTimer = {
  mode: "FOCUS",
  durationMinutes: DEFAULT_FOCUS_SETTINGS.focus_minutes,
  timeLeftSeconds: DEFAULT_FOCUS_SETTINGS.focus_minutes * 60,
  isRunning: false,
  targetEndTime: null,
  pausedAt: null,
  sessionsCompleted: 0,
  sessionStartedAt: null,
  clientSessionId: null,
  selectedHabitId: null,
  autoLogOnComplete: DEFAULT_FOCUS_SETTINGS.auto_log,
};

function loadTimer(): PersistedTimer {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialTimer;
    const parsed = JSON.parse(raw) as Partial<PersistedTimer>;
    const merged = { ...initialTimer, ...parsed };
    if (merged.isRunning && !merged.targetEndTime) return initialTimer;
    return merged;
  } catch {
    return initialTimer;
  }
}

let lastPersisted: string | null = null;

function removePersisted() {
  lastPersisted = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}

function persistTimer(state: PersistedTimer) {
  const snapshot: PersistedTimer = {
    mode: state.mode,
    durationMinutes: state.durationMinutes,
    timeLeftSeconds: state.isRunning ? 0 : state.timeLeftSeconds,
    isRunning: state.isRunning,
    targetEndTime: state.targetEndTime,
    pausedAt: state.pausedAt,
    sessionsCompleted: state.sessionsCompleted,
    sessionStartedAt: state.sessionStartedAt,
    clientSessionId: state.clientSessionId,
    selectedHabitId: state.selectedHabitId,
    autoLogOnComplete: state.autoLogOnComplete,
  };
  const serialized = JSON.stringify(snapshot);
  if (serialized === lastPersisted) return;
  lastPersisted = serialized;
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    return;
  }
}

let ticker: ReturnType<typeof setInterval> | null = null;

function startTicker() {
  if (ticker) return;
  ticker = setInterval(() => useTimerStore.getState().tick(), TICK_MS);
}

function stopTicker() {
  if (!ticker) return;
  clearInterval(ticker);
  ticker = null;
}

function currentSettings() {
  return useFocusSessionsStore.getState().settings ?? DEFAULT_FOCUS_SETTINGS;
}

function minutesFor(mode: TimerMode): number {
  const s = currentSettings();
  if (mode === "SHORT_BREAK") return s.short_break_minutes;
  if (mode === "LONG_BREAK") return s.long_break_minutes;
  return s.focus_minutes;
}

function nextBreakMode(sessionsCompleted: number): TimerMode {
  return sessionsCompleted % currentSettings().long_break_interval === 0
    ? "LONG_BREAK"
    : "SHORT_BREAK";
}

const freshSession = {
  sessionStartedAt: null,
  clientSessionId: null,
  pausedAt: null,
  lastCompletedAt: null,
};

function remainingSeconds(targetEndTime: number): number {
  return Math.max(0, Math.ceil((targetEndTime - Date.now()) / 1000));
}

function focusReset() {
  const focusMinutes = minutesFor("FOCUS");
  return {
    mode: "FOCUS" as TimerMode,
    durationMinutes: focusMinutes,
    timeLeftSeconds: focusMinutes * 60,
    isRunning: false,
    targetEndTime: null,
    ...freshSession,
  };
}

export const useTimerStore = create<TimerState>((set, get) => ({
  ...loadTimer(),
  lastCelebration: null,
  lastCompletedAt: null,

  start: () => {
    const { isRunning, timeLeftSeconds, sessionStartedAt, mode, selectedHabitId } = get();
    if (isRunning) return;

    const targetEndTime = Date.now() + timeLeftSeconds * 1000;
    if (!sessionStartedAt) {
      set({
        isRunning: true,
        targetEndTime,
        pausedAt: null,
        lastCompletedAt: null,
        sessionStartedAt: new Date().toISOString(),
        clientSessionId: crypto.randomUUID(),
      });
      if (mode === "FOCUS") {
        track("focus_session_started", { mode: "timer", has_habit: !!selectedHabitId });
      }
      return;
    }
    set({ isRunning: true, targetEndTime, pausedAt: null, lastCompletedAt: null });
  },

  pause: () => {
    const { isRunning, targetEndTime } = get();
    if (!isRunning || !targetEndTime) return;

    set({
      isRunning: false,
      targetEndTime: null,
      pausedAt: Date.now(),
      timeLeftSeconds: remainingSeconds(targetEndTime),
    });
  },

  endSession: async () => {
    const {
      mode,
      isRunning,
      targetEndTime,
      timeLeftSeconds,
      durationMinutes,
      pausedAt,
      sessionStartedAt,
      clientSessionId,
      selectedHabitId,
      autoLogOnComplete,
    } = get();
    if (mode !== "FOCUS" || !sessionStartedAt) return;

    const now = Date.now();
    const plannedSeconds = durationMinutes * 60;
    const remaining = isRunning && targetEndTime ? remainingSeconds(targetEndTime) : timeLeftSeconds;
    const focusedSeconds = Math.max(0, Math.min(plannedSeconds, plannedSeconds - remaining));
    const endedAt = isRunning ? now : (pausedAt ?? now);

    set(focusReset());

    if (focusedSeconds < MIN_RECORD_SECONDS || !clientSessionId) return;
    const res = await useFocusSessionsStore.getState().recordSession({
      kind: "TIMER",
      mode: "FOCUS",
      template_id: selectedHabitId,
      planned_seconds: plannedSeconds,
      duration_seconds: focusedSeconds,
      started_at: sessionStartedAt,
      ended_at: new Date(endedAt).toISOString(),
      completed: false,
      log_to_habit: autoLogOnComplete && !!selectedHabitId,
      client_session_id: clientSessionId,
    });
    if (!res) return;
    const celebration = buildCelebration(res);
    if (celebration) set({ lastCelebration: celebration });
  },

  skipBreak: () => {
    if (get().mode === "FOCUS") return;
    set(focusReset());
  },

  tick: () => {
    const { isRunning, targetEndTime } = get();
    if (!isRunning || !targetEndTime) return;

    const remaining = remainingSeconds(targetEndTime);
    if (remaining > 0) {
      if (remaining !== get().timeLeftSeconds) set({ timeLeftSeconds: remaining });
      return;
    }

    const {
      mode,
      durationMinutes,
      selectedHabitId,
      sessionsCompleted,
      autoLogOnComplete,
      clientSessionId,
    } = get();

    if (mode !== "FOCUS") {
      set(focusReset());
      return;
    }

    const nextSessions = sessionsCompleted + 1;
    const nextMode = nextBreakMode(nextSessions);
    const nextDuration = minutesFor(nextMode);

    set({
      mode: nextMode,
      durationMinutes: nextDuration,
      timeLeftSeconds: nextDuration * 60,
      isRunning: false,
      targetEndTime: null,
      sessionsCompleted: nextSessions,
      ...freshSession,
      lastCompletedAt: Date.now(),
    });

    if (!clientSessionId) return;
    const durationSeconds = durationMinutes * 60;
    void useFocusSessionsStore
      .getState()
      .recordSession({
        kind: "TIMER",
        mode: "FOCUS",
        template_id: selectedHabitId,
        planned_seconds: durationSeconds,
        duration_seconds: durationSeconds,
        started_at: new Date(targetEndTime - durationSeconds * 1000).toISOString(),
        ended_at: new Date(targetEndTime).toISOString(),
        completed: true,
        log_to_habit: autoLogOnComplete && !!selectedHabitId,
        client_session_id: clientSessionId,
      })
      .then((res) => {
        if (!res) return;
        const celebration = buildCelebration(res);
        if (celebration) set({ lastCelebration: celebration });
      });
  },

  setCustomMinutes: (minutes) => {
    if (get().sessionStartedAt) return;
    const mins = Math.max(1, Math.min(180, minutes));
    set({
      mode: "FOCUS",
      durationMinutes: mins,
      timeLeftSeconds: mins * 60,
      isRunning: false,
      targetEndTime: null,
      ...freshSession,
    });
    void useFocusSessionsStore.getState().saveSettings({ focus_minutes: mins });
  },

  selectHabit: (habitId) => {
    set({ selectedHabitId: habitId });
    void useFocusSessionsStore
      .getState()
      .saveSettings({ default_template_id: habitId });
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },

  clearTimer: () => {
    stopTicker();
    set({ ...initialTimer, lastCelebration: null, lastCompletedAt: null });
    removePersisted();
  },
}));

useTimerStore.subscribe((state, prev) => {
  if (state.isRunning !== prev.isRunning) {
    if (state.isRunning) startTicker();
    else stopTicker();
  }
  if (
    state.isRunning ||
    state.clientSessionId ||
    state.mode !== "FOCUS" ||
    state.sessionsCompleted > 0
  ) {
    persistTimer(state);
  } else if (lastPersisted !== null) {
    removePersisted();
  }
});

if (useTimerStore.getState().isRunning) {
  startTicker();
  useTimerStore.getState().tick();
}

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  if (event.newValue === null) {
    lastPersisted = null;
    useTimerStore.setState({ ...focusReset(), sessionsCompleted: 0 });
    return;
  }
  lastPersisted = event.newValue;
  useTimerStore.setState(loadTimer());
  useTimerStore.getState().tick();
});

useFocusSessionsStore.subscribe((state, prev) => {
  const settings = state.settings;
  if (!settings || settings === prev.settings) return;
  const timer = useTimerStore.getState();
  const patch: Partial<TimerState> = {
    autoLogOnComplete: settings.auto_log,
    selectedHabitId: ownedHabitId(settings.default_template_id),
  };
  if (!timer.isRunning && timer.sessionStartedAt === null) {
    const minutes = minutesFor(timer.mode);
    patch.durationMinutes = minutes;
    patch.timeLeftSeconds = minutes * 60;
  }
  useTimerStore.setState(patch);
});

useUserHabitDataStore.subscribe((state, prev) => {
  if (state.user_habits === prev.user_habits) return;
  const { selectedHabitId, selectHabit } = useTimerStore.getState();
  if (selectedHabitId && !ownedHabitId(selectedHabitId)) selectHabit(null);
});

registerUserScopedReset(() => useTimerStore.getState().clearTimer());

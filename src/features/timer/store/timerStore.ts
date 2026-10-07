import { create } from "zustand";
import type { SessionCelebration } from "../types/focus";
import { buildCelebration } from "../utils/celebration";
import {
  DEFAULT_FOCUS_SETTINGS,
  useFocusSessionsStore,
} from "./focusSessionsStore";

export type TimerMode = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";
export type { SessionCelebration };

interface TimerState {
  mode: TimerMode;
  durationMinutes: number;
  timeLeftSeconds: number;
  isRunning: boolean;
  targetEndTime: number | null;
  selectedHabitId: string | null;
  sessionsCompleted: number;
  isExpanded: boolean;
  autoLogOnComplete: boolean;
  lastCelebration: SessionCelebration | null;
  sessionStartedAt: string | null;
  clientSessionId: string | null;

  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
  setCustomMinutes: (minutes: number) => void;
  selectHabit: (habitId: string | null) => void;
  toggleExpanded: (force?: boolean) => void;
  dismissCelebration: () => void;
  clearTimer: () => void;
}

const STORAGE_KEY = "upfler-timer-settings";

function loadExpanded(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return typeof parsed.isExpanded === "boolean" ? parsed.isExpanded : false;
  } catch {
    return false;
  }
}

function saveExpanded(isExpanded: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ isExpanded }));
  } catch {
    return;
  }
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

const freshSession = { sessionStartedAt: null, clientSessionId: null };

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: "FOCUS",
  durationMinutes: DEFAULT_FOCUS_SETTINGS.focus_minutes,
  timeLeftSeconds: DEFAULT_FOCUS_SETTINGS.focus_minutes * 60,
  isRunning: false,
  targetEndTime: null,
  selectedHabitId: null,
  sessionsCompleted: 0,
  isExpanded: loadExpanded(),
  autoLogOnComplete: DEFAULT_FOCUS_SETTINGS.auto_log,
  lastCelebration: null,
  sessionStartedAt: null,
  clientSessionId: null,

  clearTimer: () =>
    set({
      mode: "FOCUS",
      durationMinutes: DEFAULT_FOCUS_SETTINGS.focus_minutes,
      timeLeftSeconds: DEFAULT_FOCUS_SETTINGS.focus_minutes * 60,
      isRunning: false,
      targetEndTime: null,
      selectedHabitId: null,
      sessionsCompleted: 0,
      autoLogOnComplete: DEFAULT_FOCUS_SETTINGS.auto_log,
      lastCelebration: null,
      ...freshSession,
    }),

  start: () => {
    const { isRunning, timeLeftSeconds, sessionStartedAt } = get();
    if (isRunning) return;

    const targetEndTime = Date.now() + timeLeftSeconds * 1000;
    if (!sessionStartedAt) {
      set({
        isRunning: true,
        targetEndTime,
        sessionStartedAt: new Date().toISOString(),
        clientSessionId: crypto.randomUUID(),
      });
      return;
    }
    set({ isRunning: true, targetEndTime });
  },

  pause: () => {
    const { isRunning, targetEndTime } = get();
    if (!isRunning || !targetEndTime) return;

    const remaining = Math.max(0, Math.ceil((targetEndTime - Date.now()) / 1000));
    set({
      isRunning: false,
      targetEndTime: null,
      timeLeftSeconds: remaining,
    });
  },

  reset: () => {
    const { durationMinutes } = get();
    set({
      isRunning: false,
      targetEndTime: null,
      timeLeftSeconds: durationMinutes * 60,
      ...freshSession,
    });
  },

  skip: () => {
    const { mode, sessionsCompleted } = get();

    if (mode === "FOCUS") {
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
      });
    } else {
      const focusMinutes = minutesFor("FOCUS");
      set({
        mode: "FOCUS",
        durationMinutes: focusMinutes,
        timeLeftSeconds: focusMinutes * 60,
        isRunning: false,
        targetEndTime: null,
        ...freshSession,
      });
    }
  },

  tick: () => {
    const { isRunning, targetEndTime } = get();
    if (!isRunning || !targetEndTime) return;

    const remaining = Math.max(0, Math.ceil((targetEndTime - Date.now()) / 1000));
    set({ timeLeftSeconds: remaining });

    if (remaining > 0) return;

    const {
      mode,
      durationMinutes,
      selectedHabitId,
      sessionsCompleted,
      autoLogOnComplete,
      sessionStartedAt,
      clientSessionId,
    } = get();

    if (mode === "FOCUS") {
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
      });

      if (sessionStartedAt && clientSessionId) {
        void useFocusSessionsStore
          .getState()
          .recordSession({
            kind: "TIMER",
            mode: "FOCUS",
            template_id: selectedHabitId,
            planned_seconds: durationMinutes * 60,
            duration_seconds: durationMinutes * 60,
            started_at: sessionStartedAt,
            ended_at: new Date().toISOString(),
            completed: true,
            log_to_habit: autoLogOnComplete && !!selectedHabitId,
            client_session_id: clientSessionId,
          })
          .then((res) => {
            if (!res) return;
            const celebration = buildCelebration(res);
            if (celebration) set({ lastCelebration: celebration });
          });
      }
    } else {
      const focusMinutes = minutesFor("FOCUS");
      set({
        mode: "FOCUS",
        durationMinutes: focusMinutes,
        timeLeftSeconds: focusMinutes * 60,
        isRunning: false,
        targetEndTime: null,
        ...freshSession,
      });
    }
  },

  setMode: (mode) => {
    const duration = minutesFor(mode);
    set({
      mode,
      durationMinutes: duration,
      timeLeftSeconds: duration * 60,
      isRunning: false,
      targetEndTime: null,
      ...freshSession,
    });
  },

  setCustomMinutes: (minutes) => {
    const mins = Math.max(1, Math.min(180, minutes));
    const { mode } = get();
    set({
      durationMinutes: mins,
      timeLeftSeconds: mins * 60,
      isRunning: false,
      targetEndTime: null,
      ...freshSession,
    });
    if (mode === "FOCUS") {
      void useFocusSessionsStore.getState().saveSettings({ focus_minutes: mins });
    }
  },

  selectHabit: (habitId) => {
    set({ selectedHabitId: habitId });
    void useFocusSessionsStore
      .getState()
      .saveSettings({ default_template_id: habitId });
  },

  toggleExpanded: (force) => {
    const next = typeof force === "boolean" ? force : !get().isExpanded;
    saveExpanded(next);
    set({ isExpanded: next });
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },
}));

useFocusSessionsStore.subscribe((state, prev) => {
  const settings = state.settings;
  if (!settings || settings === prev.settings) return;
  const timer = useTimerStore.getState();
  const patch: Partial<TimerState> = {
    autoLogOnComplete: settings.auto_log,
    selectedHabitId: settings.default_template_id,
  };
  if (!timer.isRunning && timer.mode === "FOCUS") {
    patch.durationMinutes = settings.focus_minutes;
    if (timer.sessionStartedAt === null) {
      patch.timeLeftSeconds = settings.focus_minutes * 60;
    }
  }
  useTimerStore.setState(patch);
});

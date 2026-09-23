import { create } from "zustand";
import { postHabitLog } from "@/features/habits/services/habitLogsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { usePetStore } from "@/features/pets";
import { calculateLogValueForMinutes } from "../utils/habitTimeDetector";
import { playTimerSound } from "../utils/soundEffects";

export type TimerMode = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";

export interface SessionCelebration {
  habitName: string;
  formattedAmount: string;
  petXp: number;
  petTreats: number;
  timestamp: number;
}

interface TimerState {
  mode: TimerMode;
  durationMinutes: number;
  timeLeftSeconds: number;
  isRunning: boolean;
  targetEndTime: number | null;
  selectedHabitId: string | null;
  soundEnabled: boolean;
  sessionsCompleted: number;
  isExpanded: boolean;
  autoLogOnComplete: boolean;
  lastCelebration: SessionCelebration | null;

  // Actions
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
  setCustomMinutes: (minutes: number) => void;
  selectHabit: (habitId: string | null) => void;
  toggleSound: () => void;
  toggleExpanded: (force?: boolean) => void;
  dismissCelebration: () => void;
}

const STORAGE_KEY = "upfler-timer-settings";

interface PersistedSettings {
  soundEnabled: boolean;
  isExpanded: boolean;
  selectedHabitId: string | null;
  durationMinutes: number;
}

function loadPersistedSettings(): PersistedSettings {
  if (typeof window === "undefined") {
    return { soundEnabled: true, isExpanded: false, selectedHabitId: null, durationMinutes: 25 };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { soundEnabled: true, isExpanded: false, selectedHabitId: null, durationMinutes: 25 };
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
      isExpanded: typeof parsed.isExpanded === "boolean" ? parsed.isExpanded : false,
      selectedHabitId: typeof parsed.selectedHabitId === "string" ? parsed.selectedHabitId : null,
      durationMinutes: typeof parsed.durationMinutes === "number" ? parsed.durationMinutes : 25,
    };
  } catch {
    return { soundEnabled: true, isExpanded: false, selectedHabitId: null, durationMinutes: 25 };
  }
}

function savePersistedSettings(settings: Partial<PersistedSettings>) {
  if (typeof window === "undefined") return;
  try {
    const current = loadPersistedSettings();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...settings }));
  } catch {
    // safe fallback
  }
}

const DEFAULT_SETTINGS = loadPersistedSettings();
const DEFAULT_FOCUS_MINUTES = DEFAULT_SETTINGS.durationMinutes || 25;

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: "FOCUS",
  durationMinutes: DEFAULT_FOCUS_MINUTES,
  timeLeftSeconds: DEFAULT_FOCUS_MINUTES * 60,
  isRunning: false,
  targetEndTime: null,
  selectedHabitId: DEFAULT_SETTINGS.selectedHabitId,
  soundEnabled: DEFAULT_SETTINGS.soundEnabled,
  sessionsCompleted: 0,
  isExpanded: DEFAULT_SETTINGS.isExpanded,
  autoLogOnComplete: true,
  lastCelebration: null,

  start: () => {
    const { isRunning, timeLeftSeconds, soundEnabled } = get();
    if (isRunning) return;

    if (soundEnabled) {
      playTimerSound("start");
    }

    const targetEndTime = Date.now() + timeLeftSeconds * 1000;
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
    });
  },

  skip: () => {
    const { mode, sessionsCompleted, soundEnabled } = get();
    if (soundEnabled) {
      playTimerSound("tick");
    }

    if (mode === "FOCUS") {
      const nextSessions = sessionsCompleted + 1;
      const nextMode: TimerMode = nextSessions % 4 === 0 ? "LONG_BREAK" : "SHORT_BREAK";
      const nextDuration = nextMode === "LONG_BREAK" ? 15 : 5;
      set({
        mode: nextMode,
        durationMinutes: nextDuration,
        timeLeftSeconds: nextDuration * 60,
        isRunning: false,
        targetEndTime: null,
        sessionsCompleted: nextSessions,
      });
    } else {
      set({
        mode: "FOCUS",
        durationMinutes: DEFAULT_FOCUS_MINUTES,
        timeLeftSeconds: DEFAULT_FOCUS_MINUTES * 60,
        isRunning: false,
        targetEndTime: null,
      });
    }
  },

  tick: () => {
    const { isRunning, targetEndTime } = get();
    if (!isRunning || !targetEndTime) return;

    const remaining = Math.max(0, Math.ceil((targetEndTime - Date.now()) / 1000));
    set({ timeLeftSeconds: remaining });

    if (remaining <= 0) {
      // Completed!
      const {
        mode,
        durationMinutes,
        selectedHabitId,
        sessionsCompleted,
        soundEnabled,
        autoLogOnComplete,
      } = get();

      // Audio notification
      if (soundEnabled) {
        if (mode === "FOCUS") {
          playTimerSound("complete");
        } else {
          playTimerSound("break");
        }
      }

      if (mode === "FOCUS") {
        const nextSessions = sessionsCompleted + 1;
        const nextMode: TimerMode = nextSessions % 4 === 0 ? "LONG_BREAK" : "SHORT_BREAK";
        const nextDuration = nextMode === "LONG_BREAK" ? 15 : 5;

        // Auto-log progress to selected habit if linked
        if (autoLogOnComplete && selectedHabitId) {
          const userHabits = useUserHabitDataStore.getState().user_habits;
          const targetHabit = userHabits.find((h) => h.template_id === selectedHabitId);

          if (targetHabit) {
            const conversion = calculateLogValueForMinutes(targetHabit, durationMinutes);
            const today = new Date().toISOString().split("T")[0];

            postHabitLog({
              template_id: targetHabit.template_id,
              value: conversion.value,
              date: today,
              log_note: `Logged via Focus Timer (${durationMinutes} mins)`,
            })
              .then(() => {
                useUserHabitDataStore.getState().fetchUserHabit();
              })
              .catch(() => {});

            // Award Pet Rewards
            try {
              const petStore = usePetStore.getState();
              const primaryPet = petStore.getPrimaryPet();
              petStore.addTreats(2);
              if (primaryPet) {
                petStore.addPetXp(primaryPet.id, 25);
                petStore.updatePetAttributes(primaryPet.id, { spirit: 1 });
              }
            } catch {
              // safe fallback
            }

            set({
              lastCelebration: {
                habitName: targetHabit.name,
                formattedAmount: conversion.formattedText,
                petXp: 25,
                petTreats: 2,
                timestamp: Date.now(),
              },
            });
          }
        }

        set({
          mode: nextMode,
          durationMinutes: nextDuration,
          timeLeftSeconds: nextDuration * 60,
          isRunning: false,
          targetEndTime: null,
          sessionsCompleted: nextSessions,
        });
      } else {
        // Break finished, ready for next focus session
        set({
          mode: "FOCUS",
          durationMinutes: DEFAULT_FOCUS_MINUTES,
          timeLeftSeconds: DEFAULT_FOCUS_MINUTES * 60,
          isRunning: false,
          targetEndTime: null,
        });
      }
    }
  },

  setMode: (mode) => {
    let duration = 25;
    if (mode === "SHORT_BREAK") duration = 5;
    if (mode === "LONG_BREAK") duration = 15;

    set({
      mode,
      durationMinutes: duration,
      timeLeftSeconds: duration * 60,
      isRunning: false,
      targetEndTime: null,
    });
  },

  setCustomMinutes: (minutes) => {
    const mins = Math.max(1, Math.min(180, minutes));
    savePersistedSettings({ durationMinutes: mins });
    set({
      durationMinutes: mins,
      timeLeftSeconds: mins * 60,
      isRunning: false,
      targetEndTime: null,
    });
  },

  selectHabit: (habitId) => {
    savePersistedSettings({ selectedHabitId: habitId });
    set({ selectedHabitId: habitId });
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    savePersistedSettings({ soundEnabled: next });
    set({ soundEnabled: next });
  },

  toggleExpanded: (force) => {
    const next = typeof force === "boolean" ? force : !get().isExpanded;
    savePersistedSettings({ isExpanded: next });
    set({ isExpanded: next });
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },
}));

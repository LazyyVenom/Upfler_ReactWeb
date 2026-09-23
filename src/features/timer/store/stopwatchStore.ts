import { create } from "zustand";
import { postHabitLog } from "@/features/habits/services/habitLogsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { usePetStore } from "@/features/pets";
import { calculateLogValueForMinutes } from "../utils/habitTimeDetector";
import type { SessionCelebration } from "./timerStore";
import { useTimerHistoryStore } from "./timerHistoryStore";

interface StopwatchState {
  elapsedSeconds: number;
  isRunning: boolean;
  startTime: number | null;
  selectedHabitId: string | null;
  lastCelebration: SessionCelebration | null;

  start: () => void;
  pause: () => void;
  reset: (recordToHistory?: boolean) => void;
  tick: () => void;
  selectHabit: (habitId: string | null) => void;
  logAndReset: () => Promise<void>;
  dismissCelebration: () => void;
}

export const useStopwatchStore = create<StopwatchState>((set, get) => ({
  elapsedSeconds: 0,
  isRunning: false,
  startTime: null,
  selectedHabitId: null,
  lastCelebration: null,

  start: () => {
    const { isRunning, elapsedSeconds } = get();
    if (isRunning) return;
    const now = Date.now();
    set({
      isRunning: true,
      startTime: now - elapsedSeconds * 1000,
    });
  },

  pause: () => {
    set({ isRunning: false, startTime: null });
  },

  reset: (recordToHistory: boolean = true) => {
    const { elapsedSeconds, selectedHabitId } = get();
    if (recordToHistory && elapsedSeconds >= 10) {
      const userHabits = useUserHabitDataStore.getState().user_habits;
      const targetHabit = selectedHabitId
        ? userHabits.find((h) => h.template_id === selectedHabitId)
        : null;

      useTimerHistoryStore.getState().addRecord({
        type: "stopwatch",
        durationSeconds: elapsedSeconds,
        habitId: targetHabit ? targetHabit.template_id : null,
        habitName: targetHabit ? targetHabit.name : null,
      });
    }

    set({
      elapsedSeconds: 0,
      isRunning: false,
      startTime: null,
    });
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
    const { selectedHabitId, elapsedSeconds } = get();
    const minutes = Math.floor(elapsedSeconds / 60);
    const userHabits = useUserHabitDataStore.getState().user_habits;
    const targetHabit = selectedHabitId
      ? userHabits.find((h) => h.template_id === selectedHabitId)
      : null;

    if (selectedHabitId && minutes > 0 && targetHabit) {
      const conversion = calculateLogValueForMinutes(targetHabit, minutes);
      const today = new Date().toISOString().split("T")[0];

      try {
        await postHabitLog({
          template_id: targetHabit.template_id,
          value: conversion.value,
          date: today,
          log_note: `Stopwatch session: ${minutes}m tracked`,
        });

        // Award Pet treats and XP
        const petStore = usePetStore.getState();
        const primaryPet = petStore.getPrimaryPet();
        petStore.addTreats(2);
        if (primaryPet) {
          petStore.addPetXp(primaryPet.id, 25);
          petStore.updatePetAttributes(primaryPet.id, { spirit: 1 });
        }

        useUserHabitDataStore.getState().fetchUserHabit();

        set({
          lastCelebration: {
            habitName: targetHabit.name,
            formattedAmount: conversion.formattedText,
            petXp: 25,
            petTreats: 2,
            timestamp: Date.now(),
          },
        });
      } catch (err) {
        console.error("Failed to log stopwatch session:", err);
      }
    }

    // Save to history (if not already handled)
    if (elapsedSeconds >= 10) {
      useTimerHistoryStore.getState().addRecord({
        type: "stopwatch",
        durationSeconds: elapsedSeconds,
        habitId: targetHabit ? targetHabit.template_id : null,
        habitName: targetHabit ? targetHabit.name : null,
      });
    }

    get().reset(false);
  },

  dismissCelebration: () => {
    set({ lastCelebration: null });
  },
}));

export default useStopwatchStore;

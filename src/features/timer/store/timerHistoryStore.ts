import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TimerHistoryRecord {
  id: string;
  type: "timer" | "stopwatch";
  durationSeconds: number;
  completedAt: string; // ISO date string
  habitId?: string | null;
  habitName?: string | null;
}

interface TimerHistoryState {
  records: TimerHistoryRecord[];
  addRecord: (
    record: Omit<TimerHistoryRecord, "id" | "completedAt">
  ) => void;
  deleteRecord: (id: string) => void;
  clearHistory: () => void;
}

const generateId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

export const useTimerHistoryStore = create<TimerHistoryState>()(
  persist(
    (set) => ({
      records: [],

      addRecord: (record) => {
        if (record.durationSeconds <= 0) return;

        const newRecord: TimerHistoryRecord = {
          ...record,
          id: generateId(),
          completedAt: new Date().toISOString(),
        };

        set((state) => ({
          records: [newRecord, ...state.records].slice(0, 100), // Keep up to 100 records
        }));
      },

      deleteRecord: (id) => {
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        }));
      },

      clearHistory: () => {
        set({ records: [] });
      },
    }),
    {
      name: "upfler_timer_history",
    }
  )
);

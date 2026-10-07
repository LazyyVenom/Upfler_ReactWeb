import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { getApiError } from "@/core/api/errors";

interface UserHabitProgressState {
  user_habits: UserHabitProgress[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetchUserHabit: () => Promise<void>;
  removeHabit: (templateId: string) => Promise<void>;
  clearUserHabit: () => void;
}

const emptyUserHabit: UserHabitProgress[] = [];

let requestSeq = 0;

export const useUserHabitDataStore = create<UserHabitProgressState>((set) => ({
  user_habits: emptyUserHabit,
  loaded: false,
  loading: false,
  error: null,

  fetchUserHabit: async () => {
    const seq = ++requestSeq;
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.habits_me);
      if (seq !== requestSeq) return;
      set({
        user_habits: Array.isArray(res.data) ? res.data : emptyUserHabit,
        loaded: true,
        loading: false,
        error: null,
      });
    } catch (err) {
      if (seq !== requestSeq) return;
      set({
        error: getApiError(err, "Failed to load habits"),
        loaded: true,
        loading: false,
      });
    }
  },
  removeHabit: async (templateId: string) => {
    try {
      await api.delete(`${endpoints.habits}/${templateId}`);
      set((state) => ({
        user_habits: state.user_habits.filter((h) => h.template_id !== templateId),
      }));
    } catch (err) {
      throw new Error(getApiError(err, "Failed to remove habit"));
    }
  },
  clearUserHabit: () => {
    requestSeq++;
    set({
      user_habits: emptyUserHabit,
      loaded: false,
      loading: false,
      error: null,
    });
  },
}));

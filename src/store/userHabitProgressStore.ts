import { create } from "zustand";
import api, { endpoints } from "../services/api";
import type { UserHabitProgress } from "../types/habits";

interface UserHabitProgressState {
  user_habits: UserHabitProgress[];
  loading: boolean;
  error: string | null;
  fetchUserHabit: (categoryId?: string) => Promise<void>;
  clearUserHabit: () => void;
}

const emptyUserHabit: UserHabitProgress[] = [];

export const useUserHabitDataStore = create<UserHabitProgressState>((set) => ({
  user_habits: emptyUserHabit,
  loading: false,
  error: null,

  fetchUserHabit: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.habits_me);
      set({
        user_habits: Array.isArray(res.data) ? res.data : [],
        loading: false,
        error: null,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load user_habits",
        loading: false,
      });
    }
  },
  clearUserHabit: () => set({ user_habits: emptyUserHabit, error: null }),
}));

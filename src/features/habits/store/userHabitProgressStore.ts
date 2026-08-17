import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { getApiError } from "@/core/api/errors";

interface UserHabitProgressState {
  user_habits: UserHabitProgress[];
  loading: boolean;
  error: string | null;
  fetchUserHabit: (categoryId?: string) => Promise<void>;
  removeHabit: (templateId: string) => Promise<void>;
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
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load user_habits"),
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
  clearUserHabit: () =>
    set({ user_habits: emptyUserHabit, loading: false, error: null }),
}));

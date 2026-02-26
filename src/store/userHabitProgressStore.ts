import { create } from "zustand";
import api, { endpoints } from "../services/api";

interface UserHabitProgress {
  template_id: string;
  name: string;
  value: number;
  streak: number;
  target_value: number;
  unit_name: string;
  unit_abbreviation: string;
  min_value: number;
  target_type: string;
}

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

  fetchUserHabit: async (categoryId?: string) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(
        categoryId
          ? endpoints.user_habits_me +
              `?category_id=${encodeURIComponent(categoryId)}`
          : endpoints.user_habits_me,
      );
      set({
        user_habits: res.data.items as UserHabitProgress[],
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

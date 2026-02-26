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

  fetchUserHabit: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.user_habits_me);
      if (typeof window !== "undefined") {
        // eslint-disable-next-line no-console
        console.log("API response for user_habits:", res.data);
      }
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

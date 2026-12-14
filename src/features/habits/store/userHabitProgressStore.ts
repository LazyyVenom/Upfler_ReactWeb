import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { createFreshness } from "@/core/api/freshness";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { getApiError } from "@/core/api/errors";
import {
  takeHabitTemplate,
  type TakeHabitPayload,
} from "@/features/habits/services/habitsApi";
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectArray, persistStore } from "@/core/cache/dataCache";
import { apiPath } from "@/core/api/path";

interface UserHabitProgressState {
  user_habits: UserHabitProgress[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetchUserHabit: () => Promise<void>;
  ensureUserHabit: () => Promise<void>;
  saveHabit: (payload: TakeHabitPayload) => Promise<void>;
  removeHabit: (templateId: string) => Promise<void>;
  clearUserHabit: () => void;
}

const emptyUserHabit: UserHabitProgress[] = [];

let requestSeq = 0;
const freshness = createFreshness(60_000);

export const useUserHabitDataStore = create<UserHabitProgressState>((set, get) => ({
  user_habits: emptyUserHabit,
  loaded: false,
  loading: false,
  error: null,

  ensureUserHabit: () => freshness.ensure(() => get().fetchUserHabit()),

  fetchUserHabit: async () => {
    const seq = ++requestSeq;
    set({ loading: true, error: null });
    try {
      const res = await getWithPrefetch<UserHabitProgress[]>(endpoints.habits_me);
      if (seq !== requestSeq) return;
      set({
        user_habits: Array.isArray(res.data) ? res.data : emptyUserHabit,
        loaded: true,
        loading: false,
        error: null,
      });
      freshness.markFresh();
    } catch (err) {
      if (seq !== requestSeq) return;
      set({
        error: getApiError(err, "Failed to load habits"),
        loaded: true,
        loading: false,
      });
    }
  },
  saveHabit: async (payload) => {
    await takeHabitTemplate(payload);
    await get().fetchUserHabit();
  },
  removeHabit: async (templateId: string) => {
    try {
      await api.delete(apiPath(endpoints.habits, templateId));
      set((state) => ({
        user_habits: state.user_habits.filter((h) => h.template_id !== templateId),
      }));
    } catch (err) {
      throw new Error(getApiError(err, "Failed to remove habit"));
    }
  },
  clearUserHabit: () => {
    requestSeq++;
    freshness.invalidate();
    set({
      user_habits: emptyUserHabit,
      loaded: false,
      loading: false,
      error: null,
    });
  },
}));

registerUserScopedReset(() => useUserHabitDataStore.getState().clearUserHabit());

persistStore(useUserHabitDataStore, {
  name: "habits-me",
  deps: (s) => [s.user_habits],
  pick: (s) => (s.loaded ? s.user_habits : undefined),
  apply: (user_habits: UserHabitProgress[]) => ({ user_habits: expectArray(user_habits) }),
});

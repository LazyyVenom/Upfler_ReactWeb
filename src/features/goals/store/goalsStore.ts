import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import type { PublishingType } from "@/shared/types/publishing_types";

export interface GoalBase {
  title: string;
  description?: string;
  quote?: string;
  publishing_type: PublishingType;
}

export interface GoalResponse extends GoalBase {
  id: string;
  created_at: string;
}

export type GoalCreationRequest = GoalBase;

interface GoalsState {
  goals: GoalResponse[];
  loading: boolean;
  error: string | null;
  fetchGoals: () => Promise<void>;
  createGoal: (goal: GoalCreationRequest) => Promise<void>;
  clearGoals: () => void;
}

const initialState: Omit<
  GoalsState,
  "fetchGoals" | "createGoal" | "clearGoals"
> = {
  goals: [],
  loading: false,
  error: null,
};

export const useGoalsStore = create<GoalsState>((set) => ({
  ...initialState,

  fetchGoals: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.goals_me);
      set({ goals: res.data.items, loading: false });
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load goals"),
        loading: false,
      });
    }
  },

  createGoal: async (goal) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.goals, goal);
      set((state) => ({
        goals: [res.data, ...state.goals],
        loading: false,
      }));
    } catch (err) {
      set({
        error: getApiError(err, "Failed to create goal"),
        loading: false,
      });
    }
  },

  clearGoals: () => set({ ...initialState }),
}));

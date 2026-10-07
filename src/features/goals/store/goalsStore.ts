import { create } from "zustand";
import { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { fetchAllPages } from "@/core/api/pagination";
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

interface GoalsState {
  goals: GoalResponse[];
  loading: boolean;
  error: string | null;
  fetchGoals: () => Promise<void>;
  clearGoals: () => void;
}

let epoch = 0;

export const useGoalsStore = create<GoalsState>((set) => ({
  goals: [],
  loading: false,
  error: null,

  fetchGoals: async () => {
    const startEpoch = ++epoch;
    set({ loading: true, error: null });
    try {
      const goals = await fetchAllPages<GoalResponse>(endpoints.goals_me);
      if (startEpoch !== epoch) return;
      set({ goals, loading: false });
    } catch (err) {
      if (startEpoch !== epoch) return;
      set({
        error: getApiError(err, "Failed to load goals"),
        loading: false,
      });
    }
  },

  clearGoals: () => {
    epoch++;
    set({ goals: [], loading: false, error: null });
  },
}));

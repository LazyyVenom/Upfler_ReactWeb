import { track } from "@/lib/analytics";
import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { fetchAllPages } from "@/core/api/pagination";
import type { PublishingType } from "@/shared/types/publishing_types";
import { registerUserScopedReset } from "@/core/session/userScope";

interface GoalInput {
  title: string;
  description: string | null;
  quote: string | null;
  publishing_type: PublishingType;
}

export interface GoalResponse extends GoalInput {
  id: string;
  created_at: string;
}

interface GoalsState {
  goals: GoalResponse[];
  loading: boolean;
  error: string | null;
  fetchGoals: () => Promise<void>;
  createGoal: (input: GoalInput) => Promise<void>;
  updateGoal: (id: string, input: GoalInput) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  clearGoals: () => void;
}

let epoch = 0;
let fetchSeq = 0;
let mutationSeq = 0;

export const useGoalsStore = create<GoalsState>((set, get) => ({
  goals: [],
  loading: false,
  error: null,

  fetchGoals: async () => {
    const startEpoch = epoch;
    const seq = ++fetchSeq;
    const startMutation = mutationSeq;
    set({ loading: true, error: null });
    try {
      const goals = await fetchAllPages<GoalResponse>(endpoints.goals_me);
      if (startEpoch !== epoch || seq !== fetchSeq) return;
      if (startMutation !== mutationSeq) {
        void get().fetchGoals();
        return;
      }
      set({ goals, loading: false });
    } catch (err) {
      if (startEpoch !== epoch || seq !== fetchSeq) return;
      set({
        error: getApiError(err, "Failed to load goals"),
        loading: false,
      });
    }
  },

  createGoal: async (input) => {
    const startEpoch = epoch;
    try {
      const res = await api.post<GoalResponse>(endpoints.goals, input);
      track("goal_created", { goal_id: res.data.id, publishing_type: input.publishing_type });
      if (startEpoch !== epoch) return;
      mutationSeq++;
      set((state) => ({ goals: [...state.goals, res.data] }));
    } catch (err) {
      throw new Error(getApiError(err, "Failed to create goal"));
    }
  },

  updateGoal: async (id, input) => {
    const startEpoch = epoch;
    try {
      const res = await api.patch<GoalResponse>(`${endpoints.goals}/${id}`, input);
      if (startEpoch !== epoch) return;
      mutationSeq++;
      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? res.data : g)),
      }));
    } catch (err) {
      throw new Error(getApiError(err, "Failed to update goal"));
    }
  },

  deleteGoal: async (id) => {
    const startEpoch = epoch;
    try {
      await api.delete(`${endpoints.goals}/${id}`);
      if (startEpoch !== epoch) return;
      mutationSeq++;
      set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }));
    } catch (err) {
      throw new Error(getApiError(err, "Failed to delete goal"));
    }
  },

  clearGoals: () => {
    epoch++;
    fetchSeq++;
    set({ goals: [], loading: false, error: null });
  },
}));

registerUserScopedReset(() => useGoalsStore.getState().clearGoals());

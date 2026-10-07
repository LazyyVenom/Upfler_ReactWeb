import { create } from "zustand";
import {
  type LearningItem,
  type CreateLearningData,
  fetchLearningsApi,
  createLearningApi,
  deleteLearningApi,
} from "../services/learningsApi";
import { getApiError } from "@/core/api/errors";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";

interface LearningsState {
  learnings: LearningItem[];
  loading: boolean;
  error: string | null;
  fetchLearnings: () => Promise<void>;
  addLearning: (data: CreateLearningData) => Promise<LearningItem>;
  deleteLearning: (id: string) => Promise<void>;
  clearLearnings: () => void;
}

let requestId = 0;

export const useLearningsStore = create<LearningsState>((set, get) => ({
  learnings: [],
  loading: false,
  error: null,

  fetchLearnings: async () => {
    const id = ++requestId;
    set({ loading: true, error: null });
    try {
      const items = await fetchLearningsApi();
      if (id !== requestId) return;
      set({ learnings: items, loading: false });
    } catch (err: unknown) {
      if (id !== requestId) return;
      set({
        loading: false,
        error: getApiError(err, "Failed to fetch learnings"),
      });
    }
  },

  addLearning: async (data) => {
    const created = await createLearningApi(data);
    announceRewardsAndSyncXp(created.rewards);
    set((state) => ({ learnings: [created, ...state.learnings] }));
    if (get().loading) void get().fetchLearnings();
    return created;
  },

  deleteLearning: async (id) => {
    set((state) => ({
      learnings: state.learnings.filter((item) => item.id !== id),
    }));
    try {
      await deleteLearningApi(id);
      if (get().loading) void get().fetchLearnings();
    } catch {
      void get().fetchLearnings();
    }
  },

  clearLearnings: () => {
    requestId++;
    set({ learnings: [], loading: false, error: null });
  },
}));

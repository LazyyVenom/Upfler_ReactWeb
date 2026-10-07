import { create } from "zustand";
import {
  type LearningItem,
  type CreateLearningData,
  fetchLearningsApi,
  createLearningApi,
  deleteLearningApi,
} from "../services/learningsApi";
import { getApiError } from "@/core/api/errors";

interface LearningsState {
  learnings: LearningItem[];
  loading: boolean;
  error: string | null;
  fetchLearnings: () => Promise<void>;
  addLearning: (data: CreateLearningData) => Promise<LearningItem>;
  deleteLearning: (id: string) => Promise<void>;
  clearLearnings: () => void;
}

export const useLearningsStore = create<LearningsState>((set, get) => ({
  learnings: [],
  loading: false,
  error: null,

  clearLearnings: () => set({ learnings: [], loading: false, error: null }),

  fetchLearnings: async () => {
    set({ loading: true, error: null });
    try {
      const items = await fetchLearningsApi();
      set({ learnings: items, loading: false });
    } catch (err: unknown) {
      set({
        loading: false,
        error: getApiError(err, "Failed to fetch learnings"),
      });
    }
  },

  addLearning: async (data) => {
    const created = await createLearningApi(data);
    set((state) => ({ learnings: [created, ...state.learnings] }));
    return created;
  },

  deleteLearning: async (id) => {
    set((state) => ({
      learnings: state.learnings.filter((item) => item.id !== id),
    }));
    try {
      await deleteLearningApi(id);
    } catch {
      get().fetchLearnings();
    }
  },
}));

import { track } from "@/lib/analytics";
import { create } from "zustand";
import {
  type LearningItem,
  type CreateLearningData,
  fetchLearningsApi,
  fetchLearningCategoriesApi,
  createLearningApi,
  deleteLearningApi,
  updateLearningApi,
} from "../services/learningsApi";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import { registerUserScopedReset } from "@/core/session/userScope";

interface LearningsState {
  learnings: LearningItem[];
  categories: string[];
  loading: boolean;
  error: string | null;
  fetchLearnings: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  rememberCategory: (category?: string | null) => void;
  addLearning: (data: CreateLearningData) => Promise<LearningItem>;
  updateLearning: (
    id: string,
    data: Partial<CreateLearningData>,
  ) => Promise<LearningItem>;
  deleteLearning: (id: string) => Promise<boolean>;
  clearLearnings: () => void;
}

let requestId = 0;
let categoriesRequestId = 0;
let epoch = 0;

function withCategory(categories: string[], category?: string | null): string[] {
  const name = category?.trim();
  if (!name) return categories;
  const key = name.toLowerCase();
  return [name, ...categories.filter((item) => item.toLowerCase() !== key)];
}

export const useLearningsStore = create<LearningsState>((set, get) => ({
  learnings: [],
  categories: [],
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

  fetchCategories: async () => {
    const id = ++categoriesRequestId;
    try {
      const categories = await fetchLearningCategoriesApi();
      if (id !== categoriesRequestId) return;
      set({ categories });
    } catch {
      return;
    }
  },

  rememberCategory: (category) => {
    set((state) => ({ categories: withCategory(state.categories, category) }));
  },

  addLearning: async (data) => {
    const startEpoch = epoch;
    const created = await createLearningApi(data);
    track("learning_created", { source: "form" });
    if (startEpoch !== epoch) return created;
    announceRewardsAndSyncXp(created.rewards);
    set((state) => ({
      learnings: [created, ...state.learnings],
      categories: withCategory(state.categories, created.category),
    }));
    if (get().loading) void get().fetchLearnings();
    return created;
  },

  updateLearning: async (id, data) => {
    const startEpoch = epoch;
    const updated = await updateLearningApi(id, data);
    if (startEpoch !== epoch) return updated;
    set((state) => ({
      learnings: state.learnings.map((item) =>
        item.id === id ? updated : item,
      ),
      categories: withCategory(state.categories, updated.category),
    }));
    return updated;
  },

  deleteLearning: async (id) => {
    const index = get().learnings.findIndex((item) => item.id === id);
    if (index === -1) {
      try {
        await deleteLearningApi(id);
        return true;
      } catch (err: unknown) {
        useToastStore
          .getState()
          .push({ text: getApiError(err, "Could not delete learning") });
        return false;
      }
    }
    const target = get().learnings[index];
    const startEpoch = epoch;
    set((state) => ({
      learnings: state.learnings.filter((item) => item.id !== id),
    }));
    try {
      await deleteLearningApi(id);
      if (startEpoch !== epoch) return true;
      if (get().loading) void get().fetchLearnings();
      return true;
    } catch (err: unknown) {
      if (startEpoch !== epoch) return false;
      set((state) => {
        if (state.learnings.some((item) => item.id === id)) return state;
        const learnings = [...state.learnings];
        learnings.splice(Math.min(index, learnings.length), 0, target);
        return { learnings };
      });
      useToastStore
        .getState()
        .push({ text: getApiError(err, "Could not delete learning") });
      return false;
    }
  },

  clearLearnings: () => {
    requestId++;
    categoriesRequestId++;
    epoch++;
    set({ learnings: [], categories: [], loading: false, error: null });
  },
}));

registerUserScopedReset(() => useLearningsStore.getState().clearLearnings());

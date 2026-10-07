import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { fetchAllPages } from "@/core/api/pagination";
import type { TemplateData } from "@/features/habits/types/habits";
import { getApiError } from "@/core/api/errors";
import { registerUserScopedReset } from "@/core/session/userScope";

export type HabitType = "POSITIVE" | "NEGATIVE" | "NEUTRAL";

interface CreateTemplatePayload {
  category_id: string;
  name: string;
  habit_type: HabitType;
  unit_id: string;
}

interface TemplateDataState {
  templates: TemplateData[];
  yourTemplates: TemplateData[];
  loading: boolean;
  error: string | null;
  yourError: string | null;
  creating: boolean;
  fetchTemplates: (categoryId?: string, search_query?: string) => Promise<void>;
  fetchYourTemplates: () => Promise<void>;
  createTemplate: (payload: CreateTemplatePayload) => Promise<void>;
  clearTemplates: () => void;
}

const emptyTemplates: TemplateData[] = [];

let epoch = 0;
let templatesSeq = 0;
let yourSeq = 0;

export const useTemplateDataStore = create<TemplateDataState>((set, get) => ({
  templates: emptyTemplates,
  yourTemplates: emptyTemplates,
  loading: false,
  error: null,
  yourError: null,
  creating: false,

  fetchTemplates: async (categoryId, search_query) => {
    const seq = ++templatesSeq;
    set({ loading: true, error: null });
    const params: Record<string, string> = {};
    if (categoryId) params.category_id = categoryId;
    if (search_query && search_query.trim() !== "") {
      params.search_query = search_query.trim();
    }
    try {
      const templates = await fetchAllPages<TemplateData>(
        endpoints.habits_templates,
        params,
      );
      if (seq !== templatesSeq) return;
      set({ templates, loading: false });
    } catch (err) {
      if (seq !== templatesSeq) return;
      set({
        error: getApiError(err, "Failed to load templates"),
        loading: false,
      });
    }
  },

  fetchYourTemplates: async () => {
    const seq = ++yourSeq;
    set({ yourError: null });
    try {
      const yourTemplates = await fetchAllPages<TemplateData>(
        endpoints.habits_templates_me,
      );
      if (seq !== yourSeq) return;
      set({ yourTemplates });
    } catch (err) {
      if (seq !== yourSeq) return;
      set({ yourError: getApiError(err, "Failed to load your templates") });
    }
  },

  createTemplate: async (payload) => {
    const startEpoch = epoch;
    set({ creating: true });
    try {
      await api.post(endpoints.habits_templates, payload);
    } catch (err) {
      if (startEpoch === epoch) set({ creating: false });
      throw new Error(getApiError(err, "Failed to create template"));
    }
    if (startEpoch !== epoch) return;
    set({ creating: false });
    void get().fetchYourTemplates();
    void get().fetchTemplates();
  },

  clearTemplates: () => {
    epoch++;
    templatesSeq++;
    yourSeq++;
    set({
      templates: emptyTemplates,
      yourTemplates: emptyTemplates,
      loading: false,
      error: null,
      yourError: null,
      creating: false,
    });
  },
}));

registerUserScopedReset(() => useTemplateDataStore.getState().clearTemplates());

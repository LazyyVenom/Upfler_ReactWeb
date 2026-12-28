import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { TEMPLATE_SIDEBAR_PAGE_SIZE } from "@/core/api/pageSizes";
import { fetchAllPages } from "@/core/api/pagination";
import type { TemplateData } from "@/features/habits/types/habits";
import type { Page } from "@/core/api/types";
import { getApiError } from "@/core/api/errors";
import { registerUserScopedReset } from "@/core/session/userScope";
import { createFreshness } from "@/core/api/freshness";
import {
  deleteHabitTemplate,
  updateHabitTemplate,
  type HabitTemplateDetails,
  type UpdateTemplatePayload,
} from "@/features/habits/services/habitsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";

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
  yourLoading: boolean;
  error: string | null;
  yourError: string | null;
  creating: boolean;
  fetchTemplates: (categoryId?: string, search_query?: string) => Promise<void>;
  fetchYourTemplates: () => Promise<void>;
  ensureYourTemplates: () => Promise<void>;
  createTemplate: (payload: CreateTemplatePayload) => Promise<string>;
  updateTemplate: (
    templateId: string,
    payload: UpdateTemplatePayload,
  ) => Promise<HabitTemplateDetails>;
  deleteTemplate: (templateId: string) => Promise<void>;
  clearTemplates: () => void;
}

const emptyTemplates: TemplateData[] = [];
const SIDEBAR_PAGE_SIZE = TEMPLATE_SIDEBAR_PAGE_SIZE;

let epoch = 0;
let templatesSeq = 0;
let yourSeq = 0;
const yourFreshness = createFreshness(60_000);

export const useTemplateDataStore = create<TemplateDataState>((set, get) => ({
  templates: emptyTemplates,
  yourTemplates: emptyTemplates,
  loading: false,
  yourLoading: false,
  error: null,
  yourError: null,
  creating: false,

  fetchTemplates: async (categoryId, search_query) => {
    const seq = ++templatesSeq;
    set({ loading: true, error: null });
    const params: Record<string, string | number> = { page: 1, size: SIDEBAR_PAGE_SIZE };
    if (categoryId) params.category_id = categoryId;
    if (search_query && search_query.trim() !== "") {
      params.search_query = search_query.trim();
    }
    try {
      const res = await getWithPrefetch<Page<TemplateData>>(endpoints.habits_templates, {
        params,
      });
      if (seq !== templatesSeq) return;
      set({ templates: res.data.items, loading: false });
    } catch (err) {
      if (seq !== templatesSeq) return;
      set({
        error: getApiError(err, "Failed to load templates"),
        loading: false,
      });
    }
  },

  ensureYourTemplates: () => yourFreshness.ensure(() => get().fetchYourTemplates()),

  fetchYourTemplates: async () => {
    const seq = ++yourSeq;
    set({ yourLoading: true, yourError: null });
    try {
      const yourTemplates = await fetchAllPages<TemplateData>(
        endpoints.habits_templates_me,
      );
      if (seq !== yourSeq) return;
      set({ yourTemplates, yourLoading: false });
      yourFreshness.markFresh();
    } catch (err) {
      if (seq !== yourSeq) return;
      set({
        yourError: getApiError(err, "Failed to load your templates"),
        yourLoading: false,
      });
    }
  },

  createTemplate: async (payload) => {
    const startEpoch = epoch;
    set({ creating: true });
    let id: string;
    try {
      const { data } = await api.post<{ id: string }>(endpoints.habits_templates, payload);
      id = data.id;
    } catch (err) {
      if (startEpoch === epoch) set({ creating: false });
      throw new Error(getApiError(err, "Failed to create template"));
    }
    if (startEpoch !== epoch) return id;
    set({ creating: false });
    void get().fetchYourTemplates();
    void get().fetchTemplates();
    return id;
  },

  updateTemplate: async (templateId, payload) => {
    let updated: HabitTemplateDetails;
    try {
      updated = await updateHabitTemplate(templateId, payload);
    } catch (err) {
      throw new Error(getApiError(err, "Failed to update template"));
    }
    const replace = (list: TemplateData[]) =>
      list.map((t) => (t.id === templateId ? { ...t, ...updated } : t));
    set((state) => ({
      templates: replace(state.templates),
      yourTemplates: replace(state.yourTemplates),
    }));
    if (useUserHabitDataStore.getState().user_habits.some((h) => h.template_id === templateId)) {
      void useUserHabitDataStore.getState().fetchUserHabit();
    }
    return updated;
  },

  deleteTemplate: async (templateId) => {
    try {
      await deleteHabitTemplate(templateId);
    } catch (err) {
      throw new Error(getApiError(err, "Failed to delete template"));
    }
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== templateId),
      yourTemplates: state.yourTemplates.filter((t) => t.id !== templateId),
    }));
    useUserHabitDataStore.setState((state) => ({
      user_habits: state.user_habits.filter((h) => h.template_id !== templateId),
    }));
  },

  clearTemplates: () => {
    epoch++;
    yourFreshness.invalidate();
    templatesSeq++;
    yourSeq++;
    set({
      templates: emptyTemplates,
      yourTemplates: emptyTemplates,
      loading: false,
      yourLoading: false,
      error: null,
      yourError: null,
      creating: false,
    });
  },
}));

registerUserScopedReset(() => useTemplateDataStore.getState().clearTemplates());

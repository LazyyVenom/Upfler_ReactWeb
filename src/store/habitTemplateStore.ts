import { create } from "zustand";
import api, { endpoints } from "../services/api";

interface TemplateData {
  id: string;
  category_name: string;
  name: string;
  icon_url: string;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string;
}

interface TemplateDataState {
  templates: TemplateData[];
  yourTemplates: TemplateData[];
  loading: boolean;
  error: string | null;
  fetchTemplates: (categoryId?: string, search_query?: string) => Promise<void>;
  fetchYourTemplates: () => Promise<void>;
  clearTemplates: () => void;
  createTemplate: (payload: CreateTemplatePayload) => Promise<void>;
}

interface CreateTemplatePayload {
  category_id: string;
  name: string;
  icon_id?: string | null;
  habit_type: string;
  is_approved?: boolean;
  unit_id: string;
}

const emptyTemplates: TemplateData[] = [];

export const useTemplateDataStore = create<TemplateDataState>((set) => ({
  templates: emptyTemplates,
  yourTemplates: emptyTemplates,
  loading: false,
  error: null,

  fetchTemplates: async (categoryId?: string, search_query?: string) => {
    set({ loading: true, error: null });
    try {
      let url = endpoints.habits_templates;
      const params = [];
      if (categoryId) {
        params.push(`category_id=${encodeURIComponent(categoryId)}`);
      }
      if (search_query && search_query.trim() !== "") {
        params.push(`search_query=${encodeURIComponent(search_query)}`);
      }
      if (params.length > 0) {
        url += "?" + params.join("&");
      }
      const res = await api.get(url);
      set({
        templates: res.data.items,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load templates",
        loading: false,
      });
    }
  },

  fetchYourTemplates: async () => {
    set({ loading: true, error: null });
    try {
      let url = endpoints.habits_templates_me;
      const res = await api.get(url);
      set({
        yourTemplates: res.data.items,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load your templates",
        loading: false,
      });
    }
  },

  createTemplate: async (payload: CreateTemplatePayload) => {
    set({ loading: true, error: null });
    try {
      const dataToSend = {
        ...payload,
      };
      await api.post(endpoints.habits_templates, dataToSend);
      await useTemplateDataStore.getState().fetchTemplates();
      set({ loading: false, error: null });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to create template",
        loading: false,
      });
    }
  },

  clearTemplates: () => set({ templates: emptyTemplates, error: null }),
}));

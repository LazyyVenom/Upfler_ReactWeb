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
  loading: boolean;
  error: string | null;
  fetchTemplates: (categoryId?: string) => Promise<void>;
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
  loading: false,
  error: null,

  fetchTemplates: async (categoryId?: string) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(
        categoryId
          ? endpoints.habits_templates +
              `?category_id=${encodeURIComponent(categoryId)}`
          : endpoints.habits_templates,
      );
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

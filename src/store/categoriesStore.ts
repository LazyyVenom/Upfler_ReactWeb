import { create } from "zustand";
import api, { endpoints } from "../services/api";

interface CategoryData {
  id: string;
  category_name: string;
  name: string;
  icon_url: string;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string;
}

interface CategoryDataState {
  templates: CategoryData[];
  loading: boolean;
  error: string | null;
  fetchTemplates: (categoryId?: string) => Promise<void>;
  clearTemplates: () => void;
}

const emptyTemplates: CategoryData[] = [];

export const useCategoryDataStore = create<CategoryDataState>((set) => ({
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
  clearTemplates: () => set({ templates: emptyTemplates, error: null }),
}));

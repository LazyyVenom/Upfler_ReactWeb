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

interface TemplateDataState extends TemplateData {
  loading: boolean;
  error: string | null;
  fetchTemplateData: () => Promise<void>;
  clearTemplateData: () => void;
}

const emptyTemplateData: TemplateData = {
  id: "",
  category_name: "",
  name: "",
  icon_url: "",
  habit_type: "",
  unit_name: "",
  unit_abbreviation: "",
};

export const useTemplateDataStore = create<TemplateDataState>((set) => ({
  ...emptyTemplateData,
  loading: false,
  error: null,

  fetchTemplateData: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.mine_xp);
      const data: TemplateData = res.data;
      set({
        ...data,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load XP data",
        loading: false,
      });
    }
  },

  clearTemplateData: () => set({ ...emptyTemplateData, error: null }),
}));

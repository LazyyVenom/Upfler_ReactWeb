import { create } from "zustand";
import api, { endpoints } from "../services/api";

interface XpData {
  xp: number;
  level: number;
  required_xp: number;
  level_name: string;
  tier: string;
}

interface XpDataState extends XpData {
  loading: boolean;
  error: string | null;
  fetchXpData: () => Promise<void>;
  clearXpData: () => void;
}

const emptyXpData: XpData = {
  xp: 0,
  level: 0,
  required_xp: 0,
  level_name: "",
  tier: "",
};

export const useXpDataStore = create<XpDataState>((set) => ({
  ...emptyXpData,
  loading: false,
  error: null,

  fetchXpData: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.mine_xp);
      const data: XpData = res.data;
      set({
        xp: data.xp,
        level: data.level,
        required_xp: data.required_xp,
        level_name: data.level_name,
        tier: data.tier,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load XP data",
        loading: false,
      });
    }
  },

  clearXpData: () => set({ ...emptyXpData, error: null }),
}));

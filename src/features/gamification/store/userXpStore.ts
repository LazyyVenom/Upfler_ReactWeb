import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import type { XpData } from "@/features/gamification/types/xpStatus";
import { getApiError } from "@/core/api/errors";
import { registerUserScopedReset } from "@/core/session/userScope";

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
  current_level_xp: 0,
  next_level_xp: null,
  xp_into_level: 0,
  xp_for_next_level: null,
  is_max_level: false,
};

let fetchSeq = 0;

export const useXpDataStore = create<XpDataState>((set) => ({
  ...emptyXpData,
  loading: false,
  error: null,

  fetchXpData: async () => {
    const seq = ++fetchSeq;
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.mine_xp);
      if (seq !== fetchSeq) return;
      const data: XpData = res.data;
      set({ ...data, loading: false });
    } catch (err) {
      if (seq !== fetchSeq) return;
      set({
        error: getApiError(err, "Failed to load XP data"),
        loading: false,
      });
    }
  },

  clearXpData: () => {
    fetchSeq++;
    set({ ...emptyXpData, loading: false, error: null });
  },
}));

registerUserScopedReset(() => useXpDataStore.getState().clearXpData());

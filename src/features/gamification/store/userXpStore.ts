import { create } from "zustand";
import { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { createFreshness } from "@/core/api/freshness";
import type { XpData } from "@/features/gamification/types/xpStatus";
import { getApiError } from "@/core/api/errors";
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectObject, persistStore } from "@/core/cache/dataCache";

interface XpDataState extends XpData {
  loading: boolean;
  error: string | null;
  fetchXpData: () => Promise<void>;
  ensureXpData: () => Promise<void>;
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
const freshness = createFreshness(60_000);

export const useXpDataStore = create<XpDataState>((set, get) => ({
  ...emptyXpData,
  loading: false,
  error: null,

  ensureXpData: () => freshness.ensure(() => get().fetchXpData()),

  fetchXpData: async () => {
    const seq = ++fetchSeq;
    set({ loading: true, error: null });
    try {
      const res = await getWithPrefetch<XpData>(endpoints.mine_xp);
      if (seq !== fetchSeq) return;
      set({ ...res.data, loading: false });
      freshness.markFresh();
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
    freshness.invalidate();
    set({ ...emptyXpData, loading: false, error: null });
  },
}));

registerUserScopedReset(() => useXpDataStore.getState().clearXpData());

persistStore(useXpDataStore, {
  name: "xp-me",
  deps: (s) => Object.keys(emptyXpData).map((key) => s[key as keyof XpData]),
  pick: (s) =>
    s.level_name
      ? (Object.fromEntries(Object.keys(emptyXpData).map((key) => [key, s[key as keyof XpData]])) as unknown as XpData)
      : undefined,
  apply: (data: XpData) => ({ ...emptyXpData, ...expectObject(data) }),
});

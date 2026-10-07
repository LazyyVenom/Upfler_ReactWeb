import { create } from "zustand";
import type {
  ChestTierApi,
  ChestOpeningResult,
  CollectibleCard,
  DrawnCard,
  TreasureStats,
} from "../types/treasure";
import {
  MASTER_CARD_CATALOG,
  REQUIRED_CARDS_PER_UNLOCK,
} from "../data/treasureCatalog";
import {
  getTreasureMe,
  postDailyClaim,
  postOpenChest,
} from "../services/treasureApi";
import { getApiError } from "@/core/api/errors";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";

function fallbackCard(id: string): CollectibleCard {
  const [slot, value] = id.includes(":")
    ? id.split(":", 2)
    : [undefined, id.replace(/^pet_/, "")];
  return {
    id,
    name: id,
    category: slot ? "skin" : "pet",
    slot: slot as CollectibleCard["slot"],
    targetValue: value,
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "",
    colorAccent: "#71717a",
  };
}

interface TreasureState {
  chestCounts: Record<string, number>;
  cardCounts: Record<string, number>;
  unlockedCardIds: string[];
  stats: TreasureStats;
  canClaimDaily: boolean;
  claiming: boolean;
  loading: boolean;
  loaded: boolean;
  error: string | null;

  clearTreasure: () => void;
  fetchTreasure: () => Promise<void>;
  openChest: (tier: ChestTierApi) => Promise<ChestOpeningResult | null>;
  claimDailyChest: () => Promise<ChestTierApi | null>;
}

const initialState = {
  chestCounts: {},
  cardCounts: {},
  unlockedCardIds: [],
  stats: { totalChestsOpened: 0, totalCardsCollected: 0 },
  canClaimDaily: false,
  claiming: false,
  loading: false,
  loaded: false,
  error: null,
};

let fetchSeq = 0;

export const useTreasureStore = create<TreasureState>((set, get) => ({
  ...initialState,

  clearTreasure: () => {
    fetchSeq += 1;
    set(initialState);
  },

  fetchTreasure: async () => {
    const seq = ++fetchSeq;
    set({ loading: true });
    try {
      const data = await getTreasureMe();
      if (seq !== fetchSeq) return;
      set({
        chestCounts: data.chest_counts,
        cardCounts: data.card_counts,
        unlockedCardIds: data.unlocked_card_ids,
        stats: {
          totalChestsOpened: data.stats.total_chests_opened,
          totalCardsCollected: data.stats.total_cards_collected,
        },
        canClaimDaily: data.can_claim_daily,
        loading: false,
        loaded: true,
        error: null,
      });
    } catch (err) {
      if (seq !== fetchSeq) return;
      set({
        loading: false,
        loaded: true,
        error: getApiError(err, "Could not load treasure"),
      });
    }
  },

  openChest: async (tier) => {
    set({ error: null });
    let opening;
    try {
      opening = await postOpenChest(tier);
    } catch (err) {
      set({ error: getApiError(err, "Could not open chest") });
      return null;
    }
    void get().fetchTreasure();

    const allDrawn: DrawnCard[] = [];
    for (const drop of opening.drops) {
      const card =
        MASTER_CARD_CATALOG[drop.card_id] ?? fallbackCard(drop.card_id);
      allDrawn.push({
        card,
        isNewUnlock: drop.is_new_unlock,
        previousCount: Math.max(0, drop.count - 1),
        newCount: drop.count,
      });
    }

    return {
      id: opening.id,
      tier: opening.tier,
      openedAt: opening.opened_at,
      skinCards: allDrawn.filter((d) => d.card.category === "skin"),
      petCards: allDrawn.filter((d) => d.card.category === "pet"),
      allDrawn,
      newUnlocks: allDrawn.filter((d) => d.isNewUnlock).map((d) => d.card),
    };
  },

  claimDailyChest: async () => {
    if (get().claiming) return null;
    set({ claiming: true });
    try {
      const res = await postDailyClaim();
      set({ error: null, canClaimDaily: false });
      return res.tier;
    } catch (err) {
      set({ error: getApiError(err, "Could not claim daily chest") });
      return null;
    } finally {
      set({ claiming: false });
      void get().fetchTreasure();
    }
  },
}));

subscribeRewards((r) => {
  if (r.chest_tier) void useTreasureStore.getState().fetchTreasure();
});

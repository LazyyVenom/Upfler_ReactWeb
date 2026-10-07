import { create } from "zustand";
import type {
  ChestTierApi,
  ChestOpeningResponse,
  ChestOpeningResult,
  DrawnCard,
  CardProgressInfo,
  TreasureStats,
} from "../types/treasure";
import {
  MASTER_CARD_CATALOG,
  ALL_COLLECTIBLE_CARDS,
  REQUIRED_CARDS_PER_UNLOCK,
} from "../data/treasureCatalog";
import {
  getTreasureHistory,
  getTreasureMe,
  postDailyClaim,
  postOpenChest,
} from "../services/treasureApi";
import { getApiError } from "@/core/api/errors";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";
import type { PetSpeciesId } from "@/features/pets/types/pet";

interface TreasureState {
  chestCounts: Record<string, number>;
  cardCounts: Record<string, number>;
  unlockedCardIds: string[];
  stats: TreasureStats;
  canClaimDaily: boolean;
  history: ChestOpeningResponse[];
  loading: boolean;
  loaded: boolean;
  error: string | null;

  clearTreasure: () => void;
  fetchTreasure: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  openChest: (tier: ChestTierApi) => Promise<ChestOpeningResult | null>;
  claimDailyChest: () => Promise<ChestTierApi | null>;

  isItemUnlocked: (cardId: string) => boolean;
  isAvatarItemUnlocked: (slot: string, value: string) => boolean;
  isPetSpeciesUnlocked: (speciesId: PetSpeciesId) => boolean;
  getCardProgress: (cardId: string) => CardProgressInfo;
  getAllCardsProgress: () => CardProgressInfo[];
  getTotalUnlockedCount: () => number;
}

function progressFor(
  cardId: string,
  counts: Record<string, number>,
  unlocked: string[],
): CardProgressInfo {
  const card = MASTER_CARD_CATALOG[cardId];
  const currentCount = counts[cardId] || 0;
  const requiredCount = card?.requiredCount || REQUIRED_CARDS_PER_UNLOCK;
  return {
    card,
    currentCount,
    requiredCount,
    isUnlocked: unlocked.includes(cardId),
    progressPercentage: Math.min(
      100,
      Math.round((currentCount / requiredCount) * 100),
    ),
  };
}

export const useTreasureStore = create<TreasureState>((set, get) => ({
  chestCounts: {},
  cardCounts: {},
  unlockedCardIds: [],
  stats: { totalChestsOpened: 0, totalCardsCollected: 0 },
  canClaimDaily: false,
  history: [],
  loading: false,
  loaded: false,
  error: null,

  clearTreasure: () =>
    set({
      chestCounts: {},
      cardCounts: {},
      unlockedCardIds: [],
      stats: { totalChestsOpened: 0, totalCardsCollected: 0 },
      canClaimDaily: false,
      history: [],
      loading: false,
      loaded: false,
      error: null,
    }),

  fetchTreasure: async () => {
    set({ loading: true });
    try {
      const data = await getTreasureMe();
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
      set({
        loading: false,
        error: getApiError(err, "Could not load treasure"),
      });
    }
  },

  fetchHistory: async () => {
    try {
      const history = await getTreasureHistory(20);
      set({ history });
    } catch (err) {
      set({ error: getApiError(err, "Could not load history") });
    }
  },

  openChest: async (tier) => {
    let opening: ChestOpeningResponse;
    set({ error: null });
    try {
      opening = await postOpenChest(tier);
    } catch (err) {
      set({ error: getApiError(err, "Could not open chest") });
      return null;
    }
    await get().fetchTreasure();
    const counts = get().cardCounts;

    const allDrawn: DrawnCard[] = [];
    for (const drop of opening.drops) {
      const card = MASTER_CARD_CATALOG[drop.card_id];
      if (!card) continue;
      const newCount = counts[drop.card_id] || 0;
      allDrawn.push({
        card,
        isNewUnlock: drop.is_new_unlock,
        previousCount: Math.max(0, newCount - drop.count),
        newCount,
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
    try {
      const res = await postDailyClaim();
      set({ error: null });
      await get().fetchTreasure();
      return res.tier;
    } catch (err) {
      set({ error: getApiError(err, "Could not claim daily chest") });
      return null;
    }
  },

  isItemUnlocked: (cardId) => get().unlockedCardIds.includes(cardId),

  isAvatarItemUnlocked: (slot, value) =>
    get().isItemUnlocked(`${slot}:${value}`),

  isPetSpeciesUnlocked: (speciesId) => get().isItemUnlocked(`pet_${speciesId}`),

  getCardProgress: (cardId) =>
    progressFor(cardId, get().cardCounts, get().unlockedCardIds),

  getAllCardsProgress: () => {
    const { cardCounts, unlockedCardIds } = get();
    return ALL_COLLECTIBLE_CARDS.map((c) =>
      progressFor(c.id, cardCounts, unlockedCardIds),
    );
  },

  getTotalUnlockedCount: () => {
    const ids = get().unlockedCardIds;
    return ALL_COLLECTIBLE_CARDS.filter((c) => ids.includes(c.id)).length;
  },
}));

subscribeRewards((r) => {
  if (r.chest_tier) void useTreasureStore.getState().fetchTreasure();
});

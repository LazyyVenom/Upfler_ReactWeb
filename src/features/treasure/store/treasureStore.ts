import { create } from "zustand";
import type {
  CatalogCardResponse,
  ChestOpeningResponse,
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
  getTreasureCatalog,
  getTreasureHistory,
  getTreasureMe,
  postDailyClaim,
  postOpenChest,
} from "../services/treasureApi";
import { getApiError } from "@/core/api/errors";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";
import { registerUserScopedReset } from "@/core/session/userScope";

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

function fromCatalog(card: CatalogCardResponse): CollectibleCard {
  const base = MASTER_CARD_CATALOG[card.id] ?? fallbackCard(card.id);
  return {
    ...base,
    name: card.name,
    category: card.category === "PET" ? "pet" : "skin",
    slot: (card.slot ?? undefined) as CollectibleCard["slot"],
    targetValue: card.target_value ?? base.targetValue,
    requiredCount: card.required_count,
  };
}

function findCard(cards: CollectibleCard[], id: string): CollectibleCard {
  return (
    cards.find((c) => c.id === id) ?? MASTER_CARD_CATALOG[id] ?? fallbackCard(id)
  );
}

function toOpeningResult(
  opening: ChestOpeningResponse,
  cards: CollectibleCard[],
): ChestOpeningResult {
  const allDrawn: DrawnCard[] = opening.drops.map((drop) => ({
    card: findCard(cards, drop.card_id),
    isNewUnlock: drop.is_new_unlock,
    previousCount: Math.max(0, drop.count - 1),
    newCount: drop.count,
  }));
  return {
    id: opening.id,
    tier: opening.tier,
    openedAt: opening.opened_at,
    skinCards: allDrawn.filter((d) => d.card.category === "skin"),
    petCards: allDrawn.filter((d) => d.card.category === "pet"),
    allDrawn,
    newUnlocks: allDrawn.filter((d) => d.isNewUnlock).map((d) => d.card),
  };
}

interface TreasureState {
  chestCounts: Record<string, number>;
  cardCounts: Record<string, number>;
  unlockedCardIds: string[];
  stats: TreasureStats;
  canClaimDaily: boolean;
  cards: CollectibleCard[];
  chestCardCounts: Partial<Record<ChestTierApi, number>>;
  catalogLoaded: boolean;
  history: ChestOpeningResult[];
  claiming: boolean;
  loading: boolean;
  loaded: boolean;
  error: string | null;

  clearTreasure: () => void;
  fetchTreasure: () => Promise<void>;
  fetchCatalog: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  openChest: (tier: ChestTierApi) => Promise<ChestOpeningResult | null>;
  claimDailyChest: () => Promise<ChestTierApi | null>;
}

const initialState = {
  chestCounts: {},
  cardCounts: {},
  unlockedCardIds: [],
  stats: { totalChestsOpened: 0, totalCardsCollected: 0 },
  canClaimDaily: false,
  cards: [],
  chestCardCounts: {},
  catalogLoaded: false,
  history: [],
  claiming: false,
  loading: false,
  loaded: false,
  error: null,
};

let fetchSeq = 0;
let epoch = 0;

export const useTreasureStore = create<TreasureState>((set, get) => ({
  ...initialState,

  clearTreasure: () => {
    fetchSeq += 1;
    epoch += 1;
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

  fetchCatalog: async () => {
    if (get().catalogLoaded) return;
    try {
      const data = await getTreasureCatalog();
      const chestCardCounts: Partial<Record<ChestTierApi, number>> = {};
      for (const c of data.chests) chestCardCounts[c.tier] = c.skin_cards + c.pet_cards;
      set({
        cards: data.cards.map(fromCatalog),
        chestCardCounts,
        catalogLoaded: true,
      });
    } catch (err) {
      set({ error: getApiError(err, "Could not load card catalog") });
    }
  },

  fetchHistory: async () => {
    const startEpoch = epoch;
    try {
      const data = await getTreasureHistory();
      if (startEpoch !== epoch) return;
      set({ history: data.map((o) => toOpeningResult(o, get().cards)) });
    } catch {
      return;
    }
  },

  openChest: async (tier) => {
    const startEpoch = epoch;
    set({ error: null });
    let opening;
    try {
      opening = await postOpenChest(tier);
    } catch (err) {
      if (startEpoch === epoch) {
        set({ error: getApiError(err, "Could not open chest") });
      }
      return null;
    }
    if (startEpoch !== epoch) return null;
    void get().fetchTreasure().then(() => get().fetchHistory());
    return toOpeningResult(opening, get().cards);
  },

  claimDailyChest: async () => {
    if (get().claiming) return null;
    const startEpoch = epoch;
    set({ claiming: true });
    try {
      const res = await postDailyClaim();
      if (startEpoch !== epoch) return null;
      set({ error: null, canClaimDaily: false });
      return res.tier;
    } catch (err) {
      if (startEpoch !== epoch) return null;
      set({ error: getApiError(err, "Could not claim daily chest") });
      return null;
    } finally {
      if (startEpoch === epoch) {
        set({ claiming: false });
        void get().fetchTreasure();
      }
    }
  },
}));

subscribeRewards((r) => {
  if (r.chest_tier || r.leveled_up) void useTreasureStore.getState().fetchTreasure();
});

registerUserScopedReset(() => useTreasureStore.getState().clearTreasure());

import { create } from "zustand";
import type {
  ChestTier,
  ChestOpeningResult,
  CardProgressInfo,
} from "../types/treasure";
import {
  MASTER_CARD_CATALOG,
  ALL_COLLECTIBLE_CARDS,
  REQUIRED_CARDS_PER_UNLOCK,
  generateChestLoot,
} from "../data/treasureCatalog";
import type { PetSpeciesId } from "@/features/pets/types/pet";

interface TreasureStats {
  totalChestsOpened: number;
  chestsOpenedByTier: Record<ChestTier, number>;
  totalCardsCollected: number;
}

interface TreasureState {
  chestCounts: Record<ChestTier, number>;
  cardCounts: Record<string, number>;
  lastDailyChestClaim: string | null;
  stats: TreasureStats;
  history: ChestOpeningResult[];

  // Actions
  openChest: (tier: ChestTier) => ChestOpeningResult | null;
  addChests: (tier: ChestTier, count: number) => void;
  refillTestChests: () => void;
  claimDailyChest: () => { tier: ChestTier; success: boolean };
  canClaimDailyChest: () => boolean;
  
  // Queries / Selectors
  isItemUnlocked: (cardId: string) => boolean;
  isAvatarItemUnlocked: (slot: string, value: string) => boolean;
  isPetSpeciesUnlocked: (speciesId: PetSpeciesId) => boolean;
  getCardProgress: (cardId: string) => CardProgressInfo;
  getAllCardsProgress: () => CardProgressInfo[];
  getTotalUnlockedCount: () => number;
  resetTreasureStore: () => void;
}

const INITIAL_CHESTS: Record<ChestTier, number> = {
  wooden: 3,
  iron: 2,
  gold: 1,
};

const INITIAL_STATS: TreasureStats = {
  totalChestsOpened: 0,
  chestsOpenedByTier: {
    wooden: 0,
    iron: 0,
    gold: 0,
  },
  totalCardsCollected: 0,
};

export const useTreasureStore = create<TreasureState>((set, get) => ({
  chestCounts: { ...INITIAL_CHESTS },
  cardCounts: {},
  lastDailyChestClaim: null,
  stats: { ...INITIAL_STATS },
  history: [],

  openChest: (tier: ChestTier) => {
    const state = get();
    const available = state.chestCounts[tier] || 0;
    if (available <= 0) {
      return null;
    }

    // 1. Generate Drops
    const { skinDrawn, petDrawn, allDrawn } = generateChestLoot(
      tier,
      state.cardCounts
    );

    // 2. Update Card Counts & Detect New Unlocks
    const updatedCardCounts = { ...state.cardCounts };
    const newUnlocks = allDrawn
      .filter((d) => d.isNewUnlock)
      .map((d) => d.card);

    for (const drawn of allDrawn) {
      updatedCardCounts[drawn.card.id] =
        (updatedCardCounts[drawn.card.id] || 0) + 1;
    }

    const openingResult: ChestOpeningResult = {
      id: `open_${tier}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tier,
      openedAt: new Date().toISOString(),
      skinCards: skinDrawn,
      petCards: petDrawn,
      allDrawn,
      newUnlocks,
    };

    // 3. Update Store State
    set((s) => ({
      chestCounts: {
        ...s.chestCounts,
        [tier]: Math.max(0, s.chestCounts[tier] - 1),
      },
      cardCounts: updatedCardCounts,
      stats: {
        totalChestsOpened: s.stats.totalChestsOpened + 1,
        chestsOpenedByTier: {
          ...s.stats.chestsOpenedByTier,
          [tier]: (s.stats.chestsOpenedByTier[tier] || 0) + 1,
        },
        totalCardsCollected: s.stats.totalCardsCollected + allDrawn.length,
      },
      history: [openingResult, ...s.history.slice(0, 19)], // Keep last 20 records
    }));

    return openingResult;
  },

  addChests: (tier: ChestTier, count: number) => {
    set((s) => ({
      chestCounts: {
        ...s.chestCounts,
        [tier]: Math.max(0, (s.chestCounts[tier] || 0) + count),
      },
    }));
  },

  refillTestChests: () => {
    set((s) => ({
      chestCounts: {
        wooden: (s.chestCounts.wooden || 0) + 3,
        iron: (s.chestCounts.iron || 0) + 2,
        gold: (s.chestCounts.gold || 0) + 1,
      },
    }));
  },

  claimDailyChest: () => {
    const canClaim = get().canClaimDailyChest();
    if (!canClaim) {
      return { tier: "wooden", success: false };
    }

    // Mystery roll for daily tier: 60% Wood, 30% Iron, 10% Gold
    const roll = Math.random() * 100;
    let awardedTier: ChestTier = "wooden";
    if (roll > 90) {
      awardedTier = "gold";
    } else if (roll > 60) {
      awardedTier = "iron";
    }

    const now = new Date().toISOString();
    set((s) => ({
      chestCounts: {
        ...s.chestCounts,
        [awardedTier]: (s.chestCounts[awardedTier] || 0) + 1,
      },
      lastDailyChestClaim: now,
    }));

    return { tier: awardedTier, success: true };
  },

  canClaimDailyChest: () => {
    const lastClaim = get().lastDailyChestClaim;
    if (!lastClaim) return true;
    const lastTime = new Date(lastClaim).getTime();
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return now - lastTime >= twentyFourHours;
  },

  isItemUnlocked: (cardId: string) => {
    const count = get().cardCounts[cardId] || 0;
    return count >= REQUIRED_CARDS_PER_UNLOCK;
  },

  isAvatarItemUnlocked: (slot: string, value: string) => {
    // Find matching skin card in catalog
    const match = ALL_COLLECTIBLE_CARDS.find(
      (c) => c.category === "skin" && c.slot === slot && c.targetValue === value
    );
    if (!match) return false;
    return (get().cardCounts[match.id] || 0) >= REQUIRED_CARDS_PER_UNLOCK;
  },

  isPetSpeciesUnlocked: (speciesId: PetSpeciesId) => {
    const cardId = `pet_${speciesId}`;
    return (get().cardCounts[cardId] || 0) >= REQUIRED_CARDS_PER_UNLOCK;
  },

  getCardProgress: (cardId: string) => {
    const card = MASTER_CARD_CATALOG[cardId];
    const currentCount = get().cardCounts[cardId] || 0;
    const requiredCount = card?.requiredCount || REQUIRED_CARDS_PER_UNLOCK;
    const isUnlocked = currentCount >= requiredCount;
    const progressPercentage = Math.min(
      100,
      Math.round((currentCount / requiredCount) * 100)
    );

    return {
      card,
      currentCount,
      requiredCount,
      isUnlocked,
      progressPercentage,
    };
  },

  getAllCardsProgress: () => {
    const counts = get().cardCounts;
    return ALL_COLLECTIBLE_CARDS.map((card) => {
      const currentCount = counts[card.id] || 0;
      const isUnlocked = currentCount >= card.requiredCount;
      return {
        card,
        currentCount,
        requiredCount: card.requiredCount,
        isUnlocked,
        progressPercentage: Math.min(
          100,
          Math.round((currentCount / card.requiredCount) * 100)
        ),
      };
    });
  },

  getTotalUnlockedCount: () => {
    const counts = get().cardCounts;
    return ALL_COLLECTIBLE_CARDS.filter(
      (c) => (counts[c.id] || 0) >= c.requiredCount
    ).length;
  },

  resetTreasureStore: () => {
    set({
      chestCounts: { ...INITIAL_CHESTS },
      cardCounts: {},
      lastDailyChestClaim: null,
      stats: { ...INITIAL_STATS },
      history: [],
    });
  },
}));

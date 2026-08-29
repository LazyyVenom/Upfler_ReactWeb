import type { PetSpeciesId } from "@/features/pets/types/pet";
import type { PixelAvatarConfig } from "@/features/avatar/types/avatar";

export type ChestTier = "wooden" | "iron" | "gold";

export type CardCategory = "skin" | "pet";

export type SkinSlot =
  | "hairStyle"
  | "hairColor"
  | "eyes"
  | "eyeColor"
  | "eyebrows"
  | "mouth"
  | "facialHair"
  | "headwear"
  | "glasses"
  | "accessory"
  | "skinTone"
  | "background"
  | "aura";

export interface CollectibleCard {
  id: string;                      // e.g. "skin_hair_spiky", "pet_dragon"
  name: string;                    // e.g. "Cyber Spiky Hair", "Shenron Dragon"
  category: CardCategory;          // "skin" | "pet"
  slot?: SkinSlot;                 // For skins: target avatar slot
  targetValue: string;             // Avatar config value or PetSpeciesId
  requiredCount: number;           // Always 4
  description: string;             // Flavor text & lore
  perkSummary?: string;            // Bonus or perk info
  colorAccent: string;             // Theme color for card styling
  // Optional preview override for rendering
  avatarPreviewConfig?: Partial<PixelAvatarConfig>;
  petSpeciesPreview?: PetSpeciesId;
}

export interface ChestTierConfig {
  tier: ChestTier;
  name: string;
  subtitle: string;
  description: string;
  skinCardsCount: number;          // 1 (wood), 2 (iron), 3 (gold)
  petCardsCount: number;           // 1 (wood), 2 (iron), 3 (gold)
  totalCards: number;              // 2 (wood), 4 (iron), 6 (gold)
  accentColor: string;
  bgGlowColor: string;
}

export interface DrawnCard {
  card: CollectibleCard;
  isNewUnlock: boolean;            // True if this specific draw brought total to >= 4
  previousCount: number;           // Count before this draw
  newCount: number;                // Count after this draw
}

export interface ChestOpeningResult {
  id: string;
  tier: ChestTier;
  openedAt: string;
  skinCards: DrawnCard[];
  petCards: DrawnCard[];
  allDrawn: DrawnCard[];
  newUnlocks: CollectibleCard[];
}

export interface CardProgressInfo {
  card: CollectibleCard;
  currentCount: number;
  requiredCount: number;
  isUnlocked: boolean;
  progressPercentage: number;
}

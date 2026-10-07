import type { PetSpeciesId } from "@/features/pets/types/pet";
import type { PixelAvatarConfig } from "@/features/avatar/types/avatar";

export type ChestTierApi = "WOODEN" | "IRON" | "GOLD";

type CardCategory = "skin" | "pet";

type SkinSlot =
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
  id: string;
  name: string;
  category: CardCategory;
  slot?: SkinSlot;
  targetValue: string;
  requiredCount: number;
  description: string;
  perkSummary?: string;
  colorAccent: string;

  avatarPreviewConfig?: Partial<PixelAvatarConfig>;
  petSpeciesPreview?: PetSpeciesId;
}

export interface DrawnCard {
  card: CollectibleCard;
  isNewUnlock: boolean;
  previousCount: number;
  newCount: number;
}

export interface ChestOpeningResult {
  id: string;
  tier: ChestTierApi;
  openedAt: string;
  skinCards: DrawnCard[];
  petCards: DrawnCard[];
  allDrawn: DrawnCard[];
  newUnlocks: CollectibleCard[];
}

interface CardDrop {
  card_id: string;
  count: number;
  is_new_unlock: boolean;
}

export interface ChestOpeningResponse {
  id: string;
  tier: ChestTierApi;
  drops: CardDrop[];
  opened_at: string;
}

export interface TreasureMeResponse {
  chest_counts: Record<string, number>;
  card_counts: Record<string, number>;
  unlocked_card_ids: string[];
  stats: { total_chests_opened: number; total_cards_collected: number };
  can_claim_daily: boolean;
}

export interface CatalogCardResponse {
  id: string;
  name: string;
  category: "SKIN" | "PET";
  slot: string | null;
  target_value: string | null;
  required_count: number;
}

export interface CatalogResponse {
  chests: { tier: ChestTierApi; skin_cards: number; pet_cards: number }[];
  cards: CatalogCardResponse[];
}

export interface DailyClaimResponse {
  tier: ChestTierApi;
}

export interface TreasureStats {
  totalChestsOpened: number;
  totalCardsCollected: number;
}

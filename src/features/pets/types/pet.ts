export type PetSpeciesId = string;

export type PetStage = "baby" | "companion" | "awakened";

export type PetMood = "sleepy" | "hungry" | "content" | "ecstatic";

export type PetAnim = "idle" | "happy" | "eating" | "sleeping";

export type PetQuoteCategory = "WISDOM" | "SPIRIT" | "GENERAL";

export interface PetQuote {
  id: string;
  text: string;
  author: string | null;
  category: PetQuoteCategory;
}

export interface UserPet {
  id: string;
  speciesId: PetSpeciesId;
  nickname: string;
  isPrimary: boolean;
  level: number;
  xp: number;
  vitality: number;
  bondPoints: number;
  wisdomPoints: number;
  spiritPoints: number;
  lastFedAt: string | null;
  lastInteractedAt: string | null;
  unlockedAt: string;
}

export interface PetSpeciesConfig {
  id: PetSpeciesId;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    dark: string;
    light: string;
    eye: string;
    aura?: string;
  };
}

export interface PetMoodStatus {
  mood: PetMood;
  label: string;
  badgeClass: string;
}

export type PetSpeciesId = "fox" | "kitty" | "shiba" | "owl" | "dragon";

export type PetStage = "baby" | "companion" | "awakened";

export type PetMood = "sleepy" | "hungry" | "content" | "ecstatic";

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
  name: string;
  title: string;
  description: string;
  perk: string;
  starterAvailable: boolean;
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

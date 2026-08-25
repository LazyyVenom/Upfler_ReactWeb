export type PetSpeciesId = "fox" | "kitty" | "shiba" | "owl" | "dragon";

export type PetStage = "baby" | "companion" | "awakened";

export type PetMood = "sleepy" | "hungry" | "content" | "ecstatic";

export interface PetAttributes {
  bond: number;     // ❤️ Affection from visits, petting, and check-ins
  vitality: number; // 🍖 Fullness and energy (0 to 100)
  wisdom: number;   // 🧠 Focus score from tasks & learnings
  spirit: number;   // ✨ Streak & consistency score
}

export interface UserPet {
  id: string;
  userId?: string;
  speciesId: PetSpeciesId;
  nickname: string;
  isPrimary: boolean;
  level: number;
  xp: number;
  vitality: number;        // 0-100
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
  dialogue: {
    sleepy: string[];
    hungry: string[];
    content: string[];
    ecstatic: string[];
  };
}

export interface PetMoodStatus {
  mood: PetMood;
  label: string;
  quote: string;
  badgeClass: string;
}

import type {
  PetSpeciesConfig,
  PetSpeciesId,
  PetStage,
  PetMood,
  UserPet,
  PetMoodStatus,
} from "../types/pet";

export const STAGE_1_MAX_LEVEL = 9;
export const STAGE_2_MAX_LEVEL = 24;

export function getStageFromLevel(level: number): PetStage {
  if (level < 10) return "baby";
  if (level < 25) return "companion";
  return "awakened";
}

export function getRequiredXpForLevel(level: number): number {
  return 100 + (level - 1) * 60;
}

const INTERACT_COOLDOWN_MS = 60 * 60 * 1000;

export function bondCooldownMinutes(pet: UserPet): number {
  if (!pet.lastInteractedAt) return 0;
  const remaining =
    new Date(pet.lastInteractedAt).getTime() + INTERACT_COOLDOWN_MS - Date.now();
  return remaining > 0 ? Math.ceil(remaining / 60000) : 0;
}

export const PET_SPECIES_CATALOG: Record<PetSpeciesId, PetSpeciesConfig> = {
  fox: {
    id: "fox",
    palette: {
      primary: "#f97316",
      secondary: "#c2410c",
      accent: "#fdba74",
      dark: "#3b1306",
      light: "#fff7ed",
      eye: "#38bdf8",
      aura: "#38bdf8",
    },
  },
  kitty: {
    id: "kitty",
    palette: {
      primary: "#8b5cf6",
      secondary: "#6d28d9",
      accent: "#c4b5fd",
      dark: "#1e0b3d",
      light: "#f5f3ff",
      eye: "#22c55e",
      aura: "#a855f7",
    },
  },
  shiba: {
    id: "shiba",
    palette: {
      primary: "#eab308",
      secondary: "#ca8a04",
      accent: "#fef08a",
      dark: "#3a2204",
      light: "#ffffff",
      eye: "#713f12",
      aura: "#fbbf24",
    },
  },
  owl: {
    id: "owl",
    palette: {
      primary: "#0284c7",
      secondary: "#0369a1",
      accent: "#7dd3fc",
      dark: "#0a1a33",
      light: "#f0f9ff",
      eye: "#fbbf24",
      aura: "#67e8f9",
    },
  },
  dragon: {
    id: "dragon",
    palette: {
      primary: "#dc2626",
      secondary: "#991b1b",
      accent: "#fb923c",
      dark: "#3b0a0a",
      light: "#fde68a",
      eye: "#fbbf24",
      aura: "#f97316",
    },
  },
  tabby: {
    id: "tabby",
    palette: {
      primary: "#f2a65a",
      secondary: "#c8652b",
      accent: "#fbcb8e",
      dark: "#3a1a0a",
      light: "#fff3df",
      eye: "#84cc16",
      aura: "#fde68a",
    },
  },
};

export function calculatePetMood(pet: UserPet): PetMoodStatus {
  const lastActive = pet.lastInteractedAt || pet.unlockedAt;
  const hoursSinceActive = (Date.now() - new Date(lastActive).getTime()) / (1000 * 60 * 60);

  let mood: PetMood = "content";

  if (hoursSinceActive > 18) {
    mood = "sleepy";
  } else if (pet.vitality < 30) {
    mood = "hungry";
  } else if (pet.vitality >= 80 && pet.wisdomPoints > 0) {
    mood = "ecstatic";
  } else {
    mood = "content";
  }

  const moodMeta: Record<PetMood, { label: string; badgeClass: string }> = {
    sleepy: {
      label: "Resting",
      badgeClass: "bg-ui-hover text-ui-text-secondary border-ui-border",
    },
    hungry: {
      label: "Hungry",
      badgeClass: "bg-ui-hover text-ui-text-secondary border-ui-border",
    },
    content: {
      label: "Content",
      badgeClass: "bg-ui-hover text-ui-text-secondary border-ui-border",
    },
    ecstatic: {
      label: "In The Zone",
      badgeClass: "bg-ui-accent/10 text-ui-accent border-ui-accent/20",
    },
  };

  return {
    mood,
    label: moodMeta[mood].label,
    badgeClass: moodMeta[mood].badgeClass,
  };
}

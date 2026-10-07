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
      secondary: "#ea580c",
      accent: "#fdba74",
      dark: "#0c0805",
      light: "#ffffff",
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
      dark: "#09090b",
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
      dark: "#0c0805",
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
      dark: "#030712",
      light: "#f0f9ff",
      eye: "#fbbf24",
      aura: "#67e8f9",
    },
  },
  dragon: {
    id: "dragon",
    palette: {
      primary: "#16a34a",
      secondary: "#15803d",
      accent: "#4ade80",
      dark: "#052e16",
      light: "#fef08a",
      eye: "#ef4444",
      aura: "#fbbf24",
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
      badgeClass: "bg-ui-info/10 text-ui-info border-ui-info/20",
    },
    hungry: {
      label: "Hungry",
      badgeClass: "bg-ui-warning/10 text-ui-warning border-ui-warning/20",
    },
    content: {
      label: "Content",
      badgeClass: "bg-ui-success/10 text-ui-success border-ui-success/20",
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

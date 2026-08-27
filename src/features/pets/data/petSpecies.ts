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

/**
 * Deduce a pet's visual physical stage directly from its level
 */
export function getStageFromLevel(level: number): PetStage {
  if (level < 10) return "baby";
  if (level < 25) return "companion";
  return "awakened";
}

/**
 * Required XP to advance from current level to next level
 */
export function getRequiredXpForLevel(level: number): number {
  return 100 + (level - 1) * 60;
}

/**
 * Master catalog of 5 Neo-Retro Pixel Pet Species
 */
export const PET_SPECIES_CATALOG: Record<PetSpeciesId, PetSpeciesConfig> = {
  fox: {
    id: "fox",
    name: "Kitsune Fox",
    title: "The Focus Spark",
    description: "A nimble flame-tailed fox that thrives on task momentum and deep concentration.",
    perk: "+15% Active Task XP & momentum boosts",
    starterAvailable: true,
    palette: {
      primary: "#f97316",    // Vibrant orange
      secondary: "#ea580c",  // Deep rust
      accent: "#fdba74",     // Peach highlight
      dark: "#0c0805",       // Crisp pixel outline
      light: "#ffffff",      // White muzzle/tail tip
      eye: "#38bdf8",        // Bright celestial blue eyes
      aura: "#38bdf8",       // Spirit cyan flames
    },
    dialogue: {
      sleepy: [
        "*curls tail over nose and yawns gently*",
        "Zzz... ready when you are, partner...",
      ],
      hungry: [
        "My tail is losing its spark! Got any treats?",
        "*taps paws eagerly near the food bowl*",
      ],
      content: [
        "Ready to knock out today's biggest task!",
        "I'm keeping watch while you get in the zone.",
      ],
      ecstatic: [
        "WE ARE UNSTOPPABLE TODAY! Look at that focus!",
        "*bounces in happy pixel circles*",
      ],
    },
  },
  kitty: {
    id: "kitty",
    name: "Cyber Kitty",
    title: "The Streak Sentinel",
    description: "A sharp, cybernetic feline obsessed with daily routine and habit completion.",
    perk: "+20% Habit Streak defense & bonus treats",
    starterAvailable: true,
    palette: {
      primary: "#8b5cf6",    // Neon purple
      secondary: "#6d28d9",  // Deep violet
      accent: "#c4b5fd",     // Lavender highlight
      dark: "#09090b",       // Dark pixel outline
      light: "#f5f3ff",      // White paws
      eye: "#22c55e",        // Emerald laser eyes
      aura: "#a855f7",       // Holographic pulse
    },
    dialogue: {
      sleepy: [
        "*naps on top of your habit checklist*",
        "Purrr... 5 more minutes of sleep mode...",
      ],
      hungry: [
        "Meow! Habits first, but treats second!",
        "Running low on power kibble...",
      ],
      content: [
        "Routine locked in. Let's keep the streak alive.",
        "Precision and patience build greatness.",
      ],
      ecstatic: [
        "Maximum efficiency achieved! Purrfection!",
        "*swishes holographic tail with joy*",
      ],
    },
  },
  shiba: {
    id: "shiba",
    name: "Pixel Shiba",
    title: "The Loyal Guardian",
    description: "A cheerful, resolute pup whose loyalty protects your streaks and spirits.",
    perk: "+10% Bond gains & daily check-in gifts",
    starterAvailable: true,
    palette: {
      primary: "#eab308",    // Golden tan
      secondary: "#ca8a04",  // Amber shadow
      accent: "#fef08a",     // Cream highlight
      dark: "#0c0805",       // Outline
      light: "#ffffff",      // White chest & brows
      eye: "#713f12",        // Warm brown eyes
      aura: "#fbbf24",       // Golden heroic glow
    },
    dialogue: {
      sleepy: [
        "*snoozes with a soft tail wag*",
        "Always happy to see you wake up!",
      ],
      hungry: [
        "Bark! Ready to work for some yummy kibble!",
        "*sniffs the treats bag enthusiastically*",
      ],
      content: [
        "I believe in you! Let's do this!",
        "*does a proud little victory spin*",
      ],
      ecstatic: [
        "BEST DAY EVER! You're crushing every goal!",
        "*gives enthusiastic high-fives*",
      ],
    },
  },
  owl: {
    id: "owl",
    name: "Astral Owl",
    title: "The Cosmic Scholar",
    description: "A wise nocturnal companion that loves daily reflections and deep learning.",
    perk: "+25% Learnings XP & night focus bonus",
    starterAvailable: false,
    palette: {
      primary: "#0284c7",    // Deep astral blue
      secondary: "#0369a1",  // Cosmic navy
      accent: "#7dd3fc",     // Starlight cyan
      dark: "#030712",       // Dark night outline
      light: "#f0f9ff",      // Starlight feathers
      eye: "#fbbf24",        // Golden glowing eyes
      aura: "#67e8f9",       // Orbiting stardust
    },
    dialogue: {
      sleepy: [
        "*perches quietly observing the night stars*",
        "Hoo... rest well and let your mind process...",
      ],
      hungry: [
        "Knowledge is food for the mind, but I need berries!",
        "*clicks beak curiously*",
      ],
      content: [
        "Every lesson learned is a step toward mastery.",
        "Your discipline is sharp today.",
      ],
      ecstatic: [
        "The stars align with your relentless progress!",
        "*flaps wings releasing cosmic sparkles*",
      ],
    },
  },
  dragon: {
    id: "dragon",
    name: "Shenron Dragon",
    title: "The Divine Wish Dragon",
    description: "An ancient serpentine dragon summoned through unwavering discipline, granting immense momentum and soaring vitality.",
    perk: "+30% All XP & 7 Dragon Balls celestial aura",
    starterAvailable: false,
    palette: {
      primary: "#16a34a",    // Vibrant Shenron Green
      secondary: "#15803d",  // Deep Jade Shadow
      accent: "#4ade80",     // Lime Green Highlight
      dark: "#052e16",       // Dark Emerald Outline
      light: "#fef08a",      // Cream/Yellow Underbelly Scales
      eye: "#ef4444",        // Iconic DBZ Ruby Red Dragon Eyes
      aura: "#fbbf24",       // Golden Dragon Ball Star Aura
    },
    dialogue: {
      sleepy: [
        "*coils gracefully around the 7 Dragon Balls for a rest*",
        "Speak your wish when you are ready to focus...",
      ],
      hungry: [
        "Even the eternal dragon hungers for consistency treats!",
        "*twitches whisker barbels with appetite*",
      ],
      content: [
        "Your discipline summons greatness. Keep charging your energy!",
        "Every completed task brings you closer to your ultimate wish.",
      ],
      ecstatic: [
        "YOUR WISH HAS BEEN GRANTED! Unstoppable power unleashed!",
        "*soars through golden clouds with a mighty roar*",
      ],
    },
  },
};

/**
 * Deterministically compute mood and speech status based on pet state & visit recency
 */
export function calculatePetMood(pet: UserPet): PetMoodStatus {
  const config = PET_SPECIES_CATALOG[pet.speciesId] || PET_SPECIES_CATALOG.fox;

  // 1. Check visit recency (> 18h since last interaction or creation = sleepy)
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

  const quotes = config.dialogue[mood] || config.dialogue.content;
  // Use day of year to pick consistent quote per day
  const dayOfYear = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const quote = quotes[dayOfYear % quotes.length];

  const moodMeta: Record<PetMood, { label: string; badgeClass: string }> = {
    sleepy: {
      label: "Resting",
      badgeClass: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    },
    hungry: {
      label: "Hungry",
      badgeClass: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    },
    content: {
      label: "Content",
      badgeClass: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    },
    ecstatic: {
      label: "In The Zone",
      badgeClass: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    },
  };

  return {
    mood,
    label: moodMeta[mood].label,
    quote,
    badgeClass: moodMeta[mood].badgeClass,
  };
}

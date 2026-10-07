import type {
  PixelAvatarConfig,
  SkinTone,
  HairColor,
  EyeColor,
  HeadwearColor,
  GlassesColor,
  BackgroundPattern,
  ShirtColor,
} from "../types/avatar";

export const SKIN_PALETTES: Record<
  SkinTone,
  { base: string; shadow: string; highlight: string; label: string }
> = {
  peach: {
    base: "#ffd8b3",
    shadow: "#f0b88d",
    highlight: "#ffe8d1",
    label: "Fair Peach",
  },
  tan: {
    base: "#dfa375",
    shadow: "#be7c4e",
    highlight: "#ebd4b3",
    label: "Golden Tan",
  },
  warmBrown: {
    base: "#a2653e",
    shadow: "#7e4624",
    highlight: "#be8158",
    label: "Warm Caramel",
  },
  deepBronze: {
    base: "#734122",
    shadow: "#4a2712",
    highlight: "#8d532e",
    label: "Deep Bronze",
  },
  light: {
    base: "#fbe4c8",
    shadow: "#e2c09c",
    highlight: "#fff3e3",
    label: "Light",
  },
};

export const HAIR_PALETTES: Record<
  HairColor,
  { base: string; shadow: string; highlight: string; label: string }
> = {
  brown: {
    base: "#6b3e26",
    shadow: "#432314",
    highlight: "#8e5637",
    label: "Classic Brown",
  },
  black: {
    base: "#222227",
    shadow: "#121215",
    highlight: "#42424b",
    label: "Obsidian Black",
  },
  golden: {
    base: "#f5ba31",
    shadow: "#c88a10",
    highlight: "#fce074",
    label: "Electric Gold",
  },
  fireRed: {
    base: "#dc2626",
    shadow: "#991b1b",
    highlight: "#f87171",
    label: "Crimson Fire",
  },
  emerald: {
    base: "#10b981",
    shadow: "#047857",
    highlight: "#6ee7b7",
    label: "Emerald Green",
  },
  silver: {
    base: "#cbd5e1",
    shadow: "#64748b",
    highlight: "#f1f5f9",
    label: "Silver Platinum",
  },
};

export const EYE_PALETTES: Record<EyeColor, { iris: string; pupil: string; label: string }> = {
  dark: { iris: "#2d3748", pupil: "#171923", label: "Charcoal" },
  darkBrown: { iris: "#542d17", pupil: "#251308", label: "Dark Brown" },
  oceanBlue: { iris: "#0284c7", pupil: "#075985", label: "Ocean Blue" },
  amber: { iris: "#d97706", pupil: "#78350f", label: "Amber Gold" },
  emerald: { iris: "#059669", pupil: "#064e3b", label: "Emerald" },
  crimson: { iris: "#e11d48", pupil: "#881337", label: "Ruby Crimson" },
};

export const HEADWEAR_PALETTES: Record<
  HeadwearColor,
  { base: string; shadow: string; accent: string; label: string }
> = {
  red: { base: "#ef4444", shadow: "#991b1b", accent: "#ffffff", label: "Crimson Red" },
  blue: { base: "#3b82f6", shadow: "#1e40af", accent: "#ffffff", label: "Cerulean Blue" },
  black: { base: "#334155", shadow: "#0f172a", accent: "#94a3b8", label: "Stealth Dark" },
  white: { base: "#e2e8f0", shadow: "#94a3b8", accent: "#f8fafc", label: "Arctic White" },
  gold: { base: "#f59e0b", shadow: "#b45309", accent: "#fef3c7", label: "Champion Gold" },
};

export const GLASSES_PALETTES: Record<
  GlassesColor,
  { frame: string; lens: string; glint: string; label: string }
> = {
  black: { frame: "#0f172a", lens: "#1e293b", glint: "#94a3b8", label: "Midnight Dark" },
  gold: { frame: "#f59e0b", lens: "#78350f", glint: "#fde68a", label: "Vintage Gold" },
  neon: { frame: "#06b6d4", lens: "#0891b2", glint: "#cffafe", label: "Cyber Neon" },
  silver: { frame: "#94a3b8", lens: "#475569", glint: "#f8fafc", label: "Retro Silver" },
};

export const BACKGROUND_PALETTES: Record<
  BackgroundPattern,
  { base: string; accent: string; label: string }
> = {
  emerald: { base: "#064e3b", accent: "#059669", label: "Emerald Green" },
  sunset: { base: "#7c2d12", accent: "#ea580c", label: "Sunset Orange" },
  purple: { base: "#581c87", accent: "#9333ea", label: "Royal Purple" },
  ocean: { base: "#075985", accent: "#0284c7", label: "Deep Ocean" },
  dark: { base: "#18181b", accent: "#3f3f46", label: "Midnight Zinc" },
  slate: { base: "#334155", accent: "#64748b", label: "Steel Slate" },
  none: { base: "transparent", accent: "transparent", label: "None" },
};

export const SHIRT_PALETTES: Record<
  ShirtColor,
  { base: string; shadow: string; collar: string; label: string }
> = {
  navy: { base: "#2563eb", shadow: "#1d4ed8", collar: "#3b82f6", label: "Royal Navy" },
  crimson: { base: "#dc2626", shadow: "#b91c1c", collar: "#ef4444", label: "Crimson Red" },
  charcoal: { base: "#27272a", shadow: "#18181b", collar: "#3f3f46", label: "Charcoal Black" },
  emerald: { base: "#059669", shadow: "#047857", collar: "#10b981", label: "Emerald Green" },
  purple: { base: "#7c3aed", shadow: "#6d28d9", collar: "#8b5cf6", label: "Royal Purple" },
  amber: { base: "#d97706", shadow: "#b45309", collar: "#f59e0b", label: "Amber Gold" },
  white: { base: "#f1f5f9", shadow: "#cbd5e1", collar: "#ffffff", label: "Crisp White" },
  teal: { base: "#0d9488", shadow: "#0f766e", collar: "#14b8a6", label: "Deep Teal" },
};

export const DEFAULT_AVATAR_CONFIG: PixelAvatarConfig = {
  skinTone: "peach",
  headShape: "classic",
  hairStyle: "trainer",
  hairColor: "brown",
  eyes: "trainer",
  eyeColor: "dark",
  eyebrows: "neutral",
  mouth: "smile",
  facialHair: "none",
  headwear: "none",
  headwearColor: "red",
  glasses: "none",
  glassesColor: "black",
  accessory: "none",
  shirtColor: "navy",
  background: "none",
  bgColor: "#27272a",
  aura: "none",
  displayMode: "framed",
};


export const FREE_AVATAR_ITEMS: Record<string, readonly string[]> = {
  headShape: ["classic", "round", "square"],
  skinTone: ["peach", "light", "tan", "warmBrown"],
  hairStyle: ["trainer"],
  hairColor: ["brown"],
  eyes: ["trainer", "happy"],
  eyeColor: ["dark", "darkBrown", "oceanBlue"],
  eyebrows: ["neutral", "intense", "raised", "soft"],
  mouth: ["smile", "smirk", "grin", "neutral"],
  facialHair: ["none", "shaved", "stubble"],
  headwear: ["none"],
  headwearColor: ["red", "blue", "black", "white"],
  glasses: ["none"],
  glassesColor: ["black", "gold", "silver"],
  accessory: ["none"],
  background: ["none", "emerald", "ocean", "dark", "slate"],
  aura: ["none"],
};

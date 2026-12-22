export const ACCENTS = {
  zinc: {
    label: "Zinc",
    dark: { value: "#d4d4d8", contrast: "#18181b" },
    light: { value: "#18181b", contrast: "#ffffff" },
  },
  indigo: {
    label: "Indigo",
    dark: { value: "#7377f4", contrast: "#0c0a2e" },
    light: { value: "#4f46e5", contrast: "#ffffff" },
  },
  violet: {
    label: "Violet",
    dark: { value: "#9a6ef7", contrast: "#1a0b3d" },
    light: { value: "#7c3aed", contrast: "#ffffff" },
  },
  blue: {
    label: "Blue",
    dark: { value: "#3b82f6", contrast: "#0b1b3a" },
    light: { value: "#2563eb", contrast: "#ffffff" },
  },
  cyan: {
    label: "Cyan",
    dark: { value: "#06b6d4", contrast: "#08343d" },
    light: { value: "#0e7490", contrast: "#ffffff" },
  },
  emerald: {
    label: "Emerald",
    dark: { value: "#10b981", contrast: "#04291d" },
    light: { value: "#047857", contrast: "#ffffff" },
  },
  amber: {
    label: "Amber",
    dark: { value: "#f59e0b", contrast: "#2b1a02" },
    light: { value: "#b45309", contrast: "#ffffff" },
  },
  rose: {
    label: "Rose",
    dark: { value: "#f43f5e", contrast: "#2a0610" },
    light: { value: "#e11d48", contrast: "#ffffff" },
  },
} as const;

export type AccentId = keyof typeof ACCENTS;

export const ACCENT_IDS = Object.keys(ACCENTS) as AccentId[];

export const DEFAULT_ACCENT: AccentId = "zinc";

export function isAccentId(value: unknown): value is AccentId {
  return typeof value === "string" && value in ACCENTS;
}

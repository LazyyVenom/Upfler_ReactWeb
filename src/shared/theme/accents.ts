/** Accent colours a user can pick for their own account.
 *  Contains tuned shades for both dark mode (vibrant/luminous) and light mode (rich/deep contrast). */
export const ACCENTS = {
  zinc: {
    label: "Zinc",
    dark: { value: "#d4d4d8", contrast: "#18181b" },
    light: { value: "#18181b", contrast: "#ffffff" },
  },
  indigo: {
    label: "Indigo",
    dark: { value: "#6366f1", contrast: "#ffffff" },
    light: { value: "#4f46e5", contrast: "#ffffff" },
  },
  violet: {
    label: "Violet",
    dark: { value: "#8b5cf6", contrast: "#ffffff" },
    light: { value: "#7c3aed", contrast: "#ffffff" },
  },
  blue: {
    label: "Blue",
    dark: { value: "#3b82f6", contrast: "#ffffff" },
    light: { value: "#2563eb", contrast: "#ffffff" },
  },
  cyan: {
    label: "Cyan",
    dark: { value: "#06b6d4", contrast: "#08343d" },
    light: { value: "#0891b2", contrast: "#ffffff" },
  },
  emerald: {
    label: "Emerald",
    dark: { value: "#10b981", contrast: "#04291d" },
    light: { value: "#059669", contrast: "#ffffff" },
  },
  amber: {
    label: "Amber",
    dark: { value: "#f59e0b", contrast: "#2b1a02" },
    light: { value: "#d97706", contrast: "#ffffff" },
  },
  rose: {
    label: "Rose",
    dark: { value: "#f43f5e", contrast: "#ffffff" },
    light: { value: "#e11d48", contrast: "#ffffff" },
  },
} as const;

export type AccentId = keyof typeof ACCENTS;

export const ACCENT_IDS = Object.keys(ACCENTS) as AccentId[];

export const DEFAULT_ACCENT: AccentId = "indigo";

export function isAccentId(value: unknown): value is AccentId {
  return typeof value === "string" && value in ACCENTS;
}

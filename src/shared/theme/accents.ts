/** Accent colours a user can pick for their own account. `contrast` is the
 *  foreground colour that stays readable on top of `value` in both themes. */
export const ACCENTS = {
  zinc: { label: "Zinc", value: "#52525b", contrast: "#ffffff" },
  indigo: { label: "Indigo", value: "#6366f1", contrast: "#ffffff" },
  violet: { label: "Violet", value: "#8b5cf6", contrast: "#ffffff" },
  blue: { label: "Blue", value: "#3b82f6", contrast: "#ffffff" },
  cyan: { label: "Cyan", value: "#06b6d4", contrast: "#08343d" },
  emerald: { label: "Emerald", value: "#10b981", contrast: "#04291d" },
  amber: { label: "Amber", value: "#f59e0b", contrast: "#2b1a02" },
  rose: { label: "Rose", value: "#f43f5e", contrast: "#ffffff" },
} as const;

export type AccentId = keyof typeof ACCENTS;

export const ACCENT_IDS = Object.keys(ACCENTS) as AccentId[];

export const DEFAULT_ACCENT: AccentId = "indigo";

export function isAccentId(value: unknown): value is AccentId {
  return typeof value === "string" && value in ACCENTS;
}

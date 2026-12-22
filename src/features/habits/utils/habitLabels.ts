const HABIT_TYPE_LABELS: Record<string, string> = {
  POSITIVE: "Build",
  NEGATIVE: "Quit",
  NEUTRAL: "Track",
};

export function habitTypeLabel(type: string | null | undefined): string | null {
  if (!type) return null;
  const known = HABIT_TYPE_LABELS[type.toUpperCase()];
  if (known) return known;
  const lower = type.toLowerCase().replace(/_/g, " ");
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function normalizeUnit(value: string): string {
  return value.trim().toLowerCase().replace(/\.$/, "").replace(/s$/, "");
}

export function unitDisplay(name: string | null | undefined, abbreviation: string | null | undefined): string {
  const unit = name?.trim() ?? "";
  const abbr = abbreviation?.trim() ?? "";
  if (!unit) return abbr;
  if (!abbr || normalizeUnit(unit) === normalizeUnit(abbr)) return unit;
  return `${unit} (${abbr})`;
}

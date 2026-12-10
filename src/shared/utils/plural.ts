export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return Math.abs(count) === 1 ? singular : plural;
}

export function countLabel(count: number, singular: string, plural?: string): string {
  return `${count} ${pluralize(count, singular, plural)}`;
}

function singularizeUnit(unit: string): string {
  if (unit.length < 3 || !/[a-z]s$/.test(unit) || /(ss|us|is)$/.test(unit)) return unit;
  if (/(ss|sh|ch|x|z)es$/.test(unit)) return unit.slice(0, -2);
  return unit.slice(0, -1);
}

export function unitLabel(amount: number, unit: string | null | undefined): string {
  if (!unit) return "";
  return Math.abs(amount) === 1 ? singularizeUnit(unit) : unit;
}

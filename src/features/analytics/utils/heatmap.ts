import type { DayStatus } from "@/features/analytics/types/analytics";

export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export interface DayCell {
  level: HeatLevel;
  skipped: boolean;
}

export function resolveDayCell(
  day: { value: number; status: DayStatus } | undefined,
  target: number,
): DayCell {
  if (!day) return { level: 0, skipped: false };
  if (day.status === "COMPLETE") return { level: 4, skipped: false };
  if (day.status === "SKIPPED") return { level: 0, skipped: true };
  if (day.value <= 0 || target <= 0) return { level: 0, skipped: false };
  const ratio = day.value / target;
  if (ratio <= 1 / 3) return { level: 1, skipped: false };
  if (ratio <= 2 / 3) return { level: 2, skipped: false };
  return { level: 3, skipped: false };
}

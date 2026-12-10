import type { DayStatus } from "@/features/analytics/types/analytics";

type HeatLevel = 0 | 1 | 2 | 3 | 4;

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

const SHORT_MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MIN_LABEL_GAP_WEEKS = 2;

export interface MonthMarker {
  weekIdx: number;
  label: string;
}

interface WeekDay {
  date: string;
  inRange: boolean;
}

function monthOf(key: string): number {
  return Number(key.slice(5, 7)) - 1;
}

function isFirstOfMonth(key: string): boolean {
  return key.slice(8, 10) === "01";
}

export function computeMonthMarkers(weeks: WeekDay[][]): MonthMarker[] {
  const markers: MonthMarker[] = [];
  weeks.forEach((week, weekIdx) => {
    const first = week.find((d) => d.inRange && isFirstOfMonth(d.date));
    if (first) markers.push({ weekIdx, label: SHORT_MONTH_NAMES[monthOf(first.date)] });
  });

  const leadWeek = weeks.findIndex((week) => week.some((d) => d.inRange));
  if (leadWeek === -1) return markers;
  if (markers.length > 0 && markers[0].weekIdx === leadWeek) return markers;
  const nextIdx = markers.length > 0 ? markers[0].weekIdx : Infinity;
  if (nextIdx - leadWeek < MIN_LABEL_GAP_WEEKS) return markers;
  const leadDay = weeks[leadWeek].find((d) => d.inRange)!;
  return [{ weekIdx: leadWeek, label: SHORT_MONTH_NAMES[monthOf(leadDay.date)] }, ...markers];
}

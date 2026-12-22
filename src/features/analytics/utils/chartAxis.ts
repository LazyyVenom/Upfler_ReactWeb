import { formatAmount } from "@/shared/utils/number";

const CHAR_WIDTH = 6;
const AXIS_PADDING = 10;
const MIN_WIDTH = 24;

export function hasOnlyWholeNumbers(values: number[]): boolean {
  return values.every((v) => Number.isInteger(v));
}

export function yAxisWidth(values: number[]): number {
  const max = values.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const min = values.reduce((m, v) => Math.min(m, v), 0);
  const longest = Math.max(formatAmount(max).length, formatAmount(min).length);
  return Math.max(MIN_WIDTH, longest * CHAR_WIDTH + AXIS_PADDING);
}

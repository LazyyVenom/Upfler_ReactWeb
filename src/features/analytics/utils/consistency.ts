import type { TargetTypeApi } from "@/core/api/types";
import { pluralize } from "@/shared/utils/plural";

const PERIOD_NOUN: Record<TargetTypeApi, string> = {
  DAILY: "day",
  WEEKLY: "week",
  MONTHLY: "month",
};

export function periodNoun(targetType: TargetTypeApi | null | undefined, count: number): string {
  return pluralize(count, PERIOD_NOUN[targetType ?? "DAILY"] ?? "day");
}

export function formatConsistency(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "0%";
  if (rate >= 1) return "100%";
  const pct = rate * 100;
  if (pct < 1) return "<1%";
  return `${Math.min(99, Math.round(pct))}%`;
}

export function consistencyBadge(stats: {
  total_count: number;
  completion_rate: number;
  target_type: TargetTypeApi | null;
}): string {
  return `${stats.total_count} ${periodNoun(stats.target_type, stats.total_count)} completed (${formatConsistency(stats.completion_rate)})`;
}

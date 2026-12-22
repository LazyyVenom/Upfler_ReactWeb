import { IoFlame } from "react-icons/io5";
import type { TargetTypeApi } from "@/core/api/types";

const PERIOD_LABELS: Record<TargetTypeApi, string> = {
  DAILY: "Day",
  WEEKLY: "Week",
  MONTHLY: "Month",
};

interface StreakBadgeProps {
  streak?: number | null;
  size?: "xs" | "sm" | "md" | "lg";
  period?: TargetTypeApi;
}

export function StreakBadge({
  streak,
  size = "sm",
  period = "DAILY",
}: StreakBadgeProps) {
  if (streak === undefined || streak === null || streak <= 0) {
    return null;
  }

  const sizeClasses = {
    xs: "text-[10px] gap-0.5",
    sm: "text-[11px] gap-0.5",
    md: "text-xs gap-1",
    lg: "text-xs sm:text-sm gap-1",
  };

  const iconSizes = {
    xs: 10,
    sm: 11,
    md: 12,
    lg: 14,
  };

  return (
    <span
      title={`${streak} ${PERIOD_LABELS[period]} Streak`}
      className={`inline-flex items-center font-medium tabular-nums text-ui-warning shrink-0 leading-none ${sizeClasses[size]}`}
    >
      <IoFlame size={iconSizes[size]} className="shrink-0 text-ui-warning" />
      <span>{streak}</span>
    </span>
  );
}

export default StreakBadge;

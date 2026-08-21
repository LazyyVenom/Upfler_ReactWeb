import { IoFlame } from "react-icons/io5";

export interface StreakBadgeProps {
  streak?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
  suffix?: string;
  showZero?: boolean;
}

export function StreakBadge({
  streak,
  className = "",
  size = "md",
  suffix = "",
  showZero = false,
}: StreakBadgeProps) {
  if (streak === undefined || streak === null || (!showZero && streak <= 0)) {
    return null;
  }

  const sizeClasses = {
    sm: "text-[11px] px-1.5 py-0.5 gap-1",
    md: "text-xs font-semibold px-2 py-0.5 gap-1",
    lg: "text-xs sm:text-sm font-semibold px-2.5 py-1 gap-1.5",
  };

  const iconSizes = {
    sm: 10,
    md: 12,
    lg: 14,
  };

  return (
    <span
      title={`${streak} Day Streak`}
      className={`inline-flex items-center font-medium rounded-md bg-amber-400/8 dark:bg-amber-400/10 text-amber-600 dark:text-amber-300/85 border border-amber-400/20 dark:border-amber-400/15 leading-none shrink-0 ${sizeClasses[size]} ${className}`}
    >
      <IoFlame size={iconSizes[size]} className="shrink-0 text-amber-500/70 dark:text-amber-300/70" />
      <span>
        {streak}
        {suffix}
      </span>
    </span>
  );
}

export default StreakBadge;

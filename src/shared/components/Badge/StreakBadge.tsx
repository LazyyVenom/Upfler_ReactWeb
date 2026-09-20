import { IoFlame } from "react-icons/io5";

export interface StreakBadgeProps {
  streak?: number | null;
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  suffix?: string;
  showZero?: boolean;
  variant?: "clean" | "pill";
}

export function StreakBadge({
  streak,
  className = "",
  size = "sm",
  suffix = "",
  showZero = false,
  variant = "clean",
}: StreakBadgeProps) {
  if (streak === undefined || streak === null || (!showZero && streak <= 0)) {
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
      title={`${streak} Day Streak`}
      className={`inline-flex items-center font-medium tabular-nums text-amber-500 dark:text-amber-400 shrink-0 leading-none ${
        variant === "pill"
          ? "bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-md"
          : ""
      } ${sizeClasses[size]} ${className}`}
    >
      <IoFlame size={iconSizes[size]} className="shrink-0 text-amber-500 dark:text-amber-400" />
      <span>
        {streak}
        {suffix}
      </span>
    </span>
  );
}

export default StreakBadge;

import { ProgressCapsule } from "@/shared/components/Progress";

interface XpBarProps {
  level: number;
  tier: string;
  level_name?: string;
  xp_into_level: number;
  xp_for_next_level: number | null;
  is_max_level: boolean;
  variant?: "compact" | "full";
}

function XpBar({
  level,
  tier,
  level_name,
  xp_into_level,
  xp_for_next_level,
  is_max_level,
  variant = "full",
}: XpBarProps) {
  const name = level_name || tier;
  const max = is_max_level || xp_for_next_level === null ? 1 : xp_for_next_level;
  const value = is_max_level ? 1 : xp_for_next_level === null ? 0 : xp_into_level;

  const label = is_max_level ? (
    "MAX"
  ) : xp_for_next_level === null ? null : (
    <>
      <span className="text-ui-text font-semibold">{xp_into_level}</span> /{" "}
      {xp_for_next_level} XP
    </>
  );

  if (variant === "compact") {
    return (
      <div className="flex flex-col w-full gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-ui-text-secondary text-xs font-medium truncate">
            {name} &middot; LVL {level}
          </span>
          <span className="text-[11px] text-ui-text-muted font-medium shrink-0 tabular-nums">
            {label}
          </span>
        </div>
        <ProgressCapsule value={value} max={max} size="xs" />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-ui-text-secondary">
          {name} &middot; LVL {level}
        </span>
        <span className="text-[11px] text-ui-text-muted tabular-nums">
          {label}
        </span>
      </div>
      <ProgressCapsule value={value} max={max} size="sm" />
    </div>
  );
}

export default XpBar;

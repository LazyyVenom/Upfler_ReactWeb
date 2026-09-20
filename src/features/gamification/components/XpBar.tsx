import { ProgressCapsule } from "@/shared/components/Progress";

interface XpBarProps {
  xp: number;
  required_xp: number;
  level: number;
  tier: string;
  level_name?: string;
  variant?: "compact" | "full";
}

function XpBar({
  xp,
  required_xp,
  level,
  tier,
  level_name,
  variant = "full",
}: XpBarProps) {
  if (variant === "compact") {
    return (
      <div className="flex flex-col w-full gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-ui-text-secondary text-xs font-medium truncate">
            {tier} (LVL {level})
          </span>
          <span className="text-[11px] text-ui-text-muted font-medium shrink-0 tabular-nums">
            <span className="text-ui-text font-semibold">{xp}</span> / {required_xp || 50} XP
          </span>
        </div>
        <ProgressCapsule value={xp} max={required_xp || 50} size="xs" />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-ui-text-secondary">
          {level_name || tier} &middot; LVL {level}
        </span>
        <span className="text-[11px] text-ui-text-muted tabular-nums">
          <span className="text-ui-text font-semibold">{xp}</span> / {required_xp || "?"} XP
        </span>
      </div>
      <ProgressCapsule value={xp} max={required_xp || 100} size="sm" />
    </div>
  );
}

export default XpBar;

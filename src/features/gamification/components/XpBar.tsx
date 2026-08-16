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
  const percent =
    required_xp > 0 ? Math.min(100, Math.round((xp / required_xp) * 100)) : 0;

  if (variant === "compact") {
    return (
      <div className="flex flex-col w-full gap-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-ui-text-muted">
          <span className="text-ui-text-heading text-xs font-bold truncate">
            {tier} (LVL {level})
          </span>
          <span className="text-2xs font-medium shrink-0">
            {xp} / {required_xp || 50} XP
          </span>
        </div>
        <div className="w-full bg-ui-surface rounded-full h-1.5 overflow-hidden border border-ui-border">
          <div
            className="bg-ui-accent h-full rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold text-ui-text-heading">
          {level_name || tier} &middot; LVL {level}
        </span>
        <span className="text-ui-text-muted">
          {xp} / {required_xp || "?"} XP
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-ui-surface overflow-hidden border border-ui-border">
        <div
          className="h-full bg-ui-accent rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default XpBar;

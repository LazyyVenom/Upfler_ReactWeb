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
      <div className="flex flex-col items-center w-full gap-0">
        <div className="flex flex-row items-center justify-center gap-1">
          <span className="text-lg font-semibold text-ui-text text-center">
            {tier}
          </span>
          <span className="text-sm font-semibold text-ui-text text-center">
            (LVL {level})
          </span>
        </div>
        <div className="w-full flex items-center justify-center gap-2 text-xs">
          <span>{xp}XP</span>
          <div className="w-32 bg-ui-active rounded h-2 overflow-hidden">
            <div
              className="bg-ui-accent h-2 rounded transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span>{required_xp}XP</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <span className="text-sm">
          {level_name} &middot; {tier}
        </span>
        <span className="text-sm text-ui-text-muted">(Level {level})</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2.5 rounded-full bg-ui-active overflow-hidden">
          <div
            className="h-full bg-ui-accent rounded-full"
            style={{ width: `${percent}%`, transition: "width 0.3s" }}
          />
        </div>
        <span className="text-xs text-ui-text-muted shrink-0">
          {xp} / {required_xp || "?"} XP
        </span>
      </div>
    </div>
  );
}

export default XpBar;

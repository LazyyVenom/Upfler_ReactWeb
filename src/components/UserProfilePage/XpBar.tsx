function XpBar({
  xp,
  required_xp,
  level,
  level_name,
  tier,
}: {
  xp: number;
  required_xp: number;
  level: number;
  level_name: string;
  tier: string;
}) {
  const percent =
    required_xp > 0 ? Math.min(100, Math.round((xp / required_xp) * 100)) : 0;
  return (
    <div className="w-full flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold">
          {level_name} &middot; {tier}
        </span>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          (Level {level})
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
          <div
            className="h-full bg-black dark:bg-zinc-100 rounded-full"
            style={{ width: `${percent}%`, transition: "width 0.3s" }}
          />
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
          {xp} / {required_xp || "?"} XP
        </span>
      </div>
    </div>
  );
}

export default XpBar;

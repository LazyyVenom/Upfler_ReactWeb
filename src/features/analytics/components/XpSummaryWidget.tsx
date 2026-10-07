import { useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components";
import XpBar from "@/features/gamification/components/XpBar";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { FaStar } from "react-icons/fa";

function XpSummaryWidgetChild() {
  const xp = useXpDataStore((s) => s.xp);
  const level = useXpDataStore((s) => s.level);
  const xp_into_level = useXpDataStore((s) => s.xp_into_level);
  const xp_for_next_level = useXpDataStore((s) => s.xp_for_next_level);
  const is_max_level = useXpDataStore((s) => s.is_max_level);
  const level_name = useXpDataStore((s) => s.level_name);
  const tier = useXpDataStore((s) => s.tier);
  const loading = useXpDataStore((s) => s.loading);
  const fetchXpData = useXpDataStore((s) => s.fetchXpData);

  useEffect(() => {
    fetchXpData();
  }, [fetchXpData]);

  if (loading && xp === 0) {
    return (
      <div className="text-xs text-ui-text-muted py-2">Loading XP...</div>
    );
  }

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Level badge */}
      <CardItem className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center shrink-0">
          <FaStar className="text-ui-accent text-sm" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold text-ui-text-heading truncate">
            {level_name || tier}
          </span>
          <span className="text-[11px] text-ui-text-muted">
            Level {level} · {tier}
          </span>
        </div>
      </CardItem>

      {/* XP Bar — reusing existing component */}
      <XpBar
        level={level}
        tier={tier}
        level_name={level_name}
        xp_into_level={xp_into_level}
        xp_for_next_level={xp_for_next_level}
        is_max_level={is_max_level}
        variant="compact"
      />

      {/* XP count */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-ui-text-muted">Total XP earned</span>
        <span className="font-bold text-ui-text">{xp.toLocaleString()} XP</span>
      </div>
    </div>
  );
}

function XpSummaryWidget() {
  const level = useXpDataStore((s) => s.level);
  return (
    <RightSideWrapper heading="Your Level" count={level ? `Lvl ${level}` : undefined}>
      <XpSummaryWidgetChild />
    </RightSideWrapper>
  );
}

export default XpSummaryWidget;

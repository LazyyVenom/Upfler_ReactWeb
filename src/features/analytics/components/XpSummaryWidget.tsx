import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { Suspense, useEffect, useState } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components";
import XpBar from "@/features/gamification/components/XpBar";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";
import { getXpHistory } from "@/features/gamification/services/rewardsApi";
import { lazyPage } from "@/shared/utils/lazyPage";
import { shiftDateKey } from "@/shared/utils/date";
import { profileDateKey } from "@/features/profile/utils/profileDate";
import { FaStar } from "react-icons/fa";

const HabitTrendChart = lazyPage(() => import("@/features/analytics/components/HabitTrendChart"));

const HISTORY_DAYS = 30;

function useXpHistory() {
  const [data, setData] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      getXpHistory(HISTORY_DAYS)
        .then((points) => {
          if (!active) return;
          const today = profileDateKey();
          const filled: Record<string, number> = {};
          for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
            filled[shiftDateKey(today, -i)] = 0;
          }
          for (const p of points) filled[p.date] = p.xp;
          setData(filled);
        })
        .catch(() => {
          if (active) setData(null);
        });
    };
    load();
    const unsubscribe = subscribeRewards(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return data;
}

function XpSummaryWidgetChild() {
  const xp = useXpDataStore((s) => s.xp);
  const level = useXpDataStore((s) => s.level);
  const xp_into_level = useXpDataStore((s) => s.xp_into_level);
  const xp_for_next_level = useXpDataStore((s) => s.xp_for_next_level);
  const is_max_level = useXpDataStore((s) => s.is_max_level);
  const level_name = useXpDataStore((s) => s.level_name);
  const tier = useXpDataStore((s) => s.tier);
  const loading = useXpDataStore((s) => s.loading);
  const ensureXpData = useXpDataStore((s) => s.ensureXpData);
  const history = useXpHistory();

  useEffect(() => {
    void ensureXpData();
  }, [ensureXpData]);

  if (loading && xp === 0) {
    return (
      <SkeletonList count={1} lines={2} />
    );
  }

  return (
    <div className="flex flex-col gap-3 w-full">
      <CardItem className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center shrink-0">
          <FaStar className="text-ui-accent text-sm" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold text-ui-text truncate">
            {level_name || tier}
          </span>
          <span className="text-[11px] text-ui-text-muted">
            Level {level} · {tier}
          </span>
        </div>
      </CardItem>

      <XpBar
        level={level}
        tier={tier}
        level_name={level_name}
        xp_into_level={xp_into_level}
        xp_for_next_level={xp_for_next_level}
        is_max_level={is_max_level}
        variant="compact"
      />

      <div className="flex items-center justify-between text-xs">
        <span className="text-ui-text-muted">Total XP earned</span>
        <span className="font-bold text-ui-text">{xp.toLocaleString()} XP</span>
      </div>

      {history && (
        <Suspense fallback={<div className="w-full h-32" />}>
          <HabitTrendChart data={history} heightClass="h-32" />
        </Suspense>
      )}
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

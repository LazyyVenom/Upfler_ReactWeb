import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaBolt,
  FaCheckCircle,
  FaFire,
  FaLightbulb,
} from "react-icons/fa";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { CardItem, RightSideWrapper } from "@/shared/components";
import { Button } from "@/shared/components/Button";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import XpBar from "@/features/gamification/components/XpBar";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import {
  UnderlineTabs,
  SegmentedToggle,
  type TabItem,
} from "@/shared/components/Tabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { useLeaderboardStore } from "@/features/leaderboards/store/leaderboardStore";
import type {
  LeaderboardCategory,
  LeaderboardPeriod,
  LeaderboardRow,
  LeaderboardScope,
} from "@/features/leaderboards/types/leaderboard";

const CATEGORY_TABS: TabItem<LeaderboardCategory>[] = [
  { key: "XP", label: "XP" },
  { key: "STREAKS", label: "Streaks" },
  { key: "TASKS", label: "Tasks" },
  { key: "LEARNINGS", label: "Learnings" },
];

const PERIOD_OPTIONS: { key: LeaderboardPeriod; label: string }[] = [
  { key: "WEEK", label: "Week" },
  { key: "MONTH", label: "Month" },
  { key: "ALL", label: "All time" },
];

const SCOPE_OPTIONS: { key: LeaderboardScope; label: string }[] = [
  { key: "GLOBAL", label: "Global" },
  { key: "FOLLOWING", label: "Following" },
];

const CATEGORY_ICON: Record<LeaderboardCategory, React.ReactNode> = {
  XP: <FaBolt size={10} />,
  STREAKS: <FaFire size={10} />,
  TASKS: <FaCheckCircle size={10} />,
  LEARNINGS: <FaLightbulb size={10} />,
};

function Score({
  score,
  category,
  className = "",
}: {
  score: number;
  category: LeaderboardCategory;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold text-ui-text tabular-nums ${className}`}
    >
      <span className="text-ui-text-muted">{CATEGORY_ICON[category]}</span>
      {score.toLocaleString()}
    </span>
  );
}

function PodiumSlot({
  row,
  category,
  featured,
}: {
  row: LeaderboardRow;
  category: LeaderboardCategory;
  featured?: boolean;
}) {
  return (
    <Link
      to={`/u/${row.username}`}
      className={`flex flex-col items-center gap-2 text-center min-w-0 ${
        featured ? "" : "pt-4"
      }`}
    >
      <div className="relative">
        <UserAvatar
          username={row.username}
          name={row.name}
          src={row.avatar_url}
          size={featured ? 80 : 64}
          shape="squircle"
          className={featured ? "border-ui-accent" : ""}
        />
        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-ui-accent text-ui-accent-contrast font-bold text-[10px] flex items-center justify-center border-2 border-ui-surface">
          {row.rank}
        </span>
      </div>
      <div className="flex flex-col items-center min-w-0 w-full px-1">
        <span className="text-xs font-semibold text-ui-text truncate max-w-full">
          {row.name}
        </span>
        <span className="text-[11px] text-ui-text-muted truncate">
          Lvl {row.level}
        </span>
      </div>
      <Score score={row.score} category={category} className="text-xs" />
    </Link>
  );
}

function LeaderboardsMainSection() {
  const category = useLeaderboardStore((s) => s.category);
  const period = useLeaderboardStore((s) => s.period);
  const scope = useLeaderboardStore((s) => s.scope);
  const data = useLeaderboardStore((s) => s.data);
  const loading = useLeaderboardStore((s) => s.loading);
  const error = useLeaderboardStore((s) => s.error);
  const setCategory = useLeaderboardStore((s) => s.setCategory);
  const setPeriod = useLeaderboardStore((s) => s.setPeriod);
  const setScope = useLeaderboardStore((s) => s.setScope);
  const fetchLeaderboard = useLeaderboardStore((s) => s.fetchLeaderboard);
  const loadMore = useLeaderboardStore((s) => s.loadMore);
  const username = useUserDataStore((s) => s.username);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  const items = data?.items ?? [];
  const podium = items.filter((r) => r.rank <= 3).slice(0, 3);
  const first = podium.find((r) => r.rank === 1);
  const second = podium.find((r) => r.rank === 2);
  const third = podium.find((r) => r.rank === 3);
  const shown = first && second && third ? [first, second, third] : [];
  const listRows = items.filter((r) => !shown.includes(r));
  const hasMore = data ? items.length < data.total : false;

  return (
    <div className="w-full flex flex-col gap-3.5">
      <PageHeader
        title="Leaderboards"
        actions={
          <SegmentedToggle<LeaderboardScope>
            options={SCOPE_OPTIONS}
            activeKey={scope}
            onChange={setScope}
            size="sm"
          />
        }
      />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <UnderlineTabs<LeaderboardCategory>
          tabs={CATEGORY_TABS}
          activeKey={category}
          onChange={setCategory}
          size="sm"
          className="flex-1 min-w-0"
        />
        {category !== "STREAKS" && (
          <SegmentedToggle<LeaderboardPeriod>
            options={PERIOD_OPTIONS}
            activeKey={period}
            onChange={setPeriod}
            size="sm"
          />
        )}
      </div>

      {error && (
        <CardItem className="flex items-center justify-between gap-3">
          <span className="text-xs text-ui-text-muted">{error}</span>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => void fetchLeaderboard()}
          >
            Retry
          </Button>
        </CardItem>
      )}

      {!error && loading && !data && (
        <div className="flex flex-col gap-1.5 w-full">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-12 w-full rounded-xl border border-ui-border bg-ui-surface animate-pulse"
            />
          ))}
        </div>
      )}

      {!error && data && items.length === 0 && (
        <CardItem className="flex items-center justify-center py-8">
          <span className="text-xs text-ui-text-muted">No entries</span>
        </CardItem>
      )}

      {first && second && third && (
        <div className="p-4 sm:p-5 rounded-xl border border-ui-border bg-ui-surface">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end w-full max-w-lg mx-auto">
            <PodiumSlot row={second} category={category} />
            <PodiumSlot row={first} category={category} featured />
            <PodiumSlot row={third} category={category} />
          </div>
        </div>
      )}

      {listRows.length > 0 && (
        <div className="flex flex-col gap-1.5 w-full">
          {listRows.map((row) => {
            const isMe = row.username === username;
            return (
              <CardItem
                key={row.username}
                className={`flex items-center justify-between gap-3 ${
                  isMe ? "bg-ui-accent-muted" : ""
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="w-8 text-center font-bold text-xs shrink-0 tabular-nums text-ui-text-muted">
                    {row.rank}
                  </span>
                  <UserAvatar
                    username={row.username}
                    name={row.name}
                    src={row.avatar_url}
                    size={32}
                  />
                  <Link
                    to={`/u/${row.username}`}
                    className="text-xs font-semibold text-ui-text truncate hover:underline"
                  >
                    {row.name}
                  </Link>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-[11px] text-ui-text-muted tabular-nums">
                    Lvl {row.level}
                  </span>
                  <Score
                    score={row.score}
                    category={category}
                    className="text-xs min-w-16 justify-end"
                  />
                </div>
              </CardItem>
            );
          })}
        </div>
      )}

      {hasMore && (
        <Button
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={() => void loadMore()}
          className="self-center"
        >
          Load more
        </Button>
      )}
    </div>
  );
}

function LeaderboardsRightSection() {
  const me = useLeaderboardStore((s) => s.data?.me ?? null);
  const category = useLeaderboardStore((s) => s.category);
  const level = useXpDataStore((s) => s.level);
  const tier = useXpDataStore((s) => s.tier);
  const xp_into_level = useXpDataStore((s) => s.xp_into_level);
  const xp_for_next_level = useXpDataStore((s) => s.xp_for_next_level);
  const is_max_level = useXpDataStore((s) => s.is_max_level);
  const fetchXpData = useXpDataStore((s) => s.fetchXpData);

  useEffect(() => {
    void fetchXpData();
  }, [fetchXpData]);

  return (
    <div className="flex flex-col gap-4 w-full">
      <RightSideWrapper heading="Your rank" maxHeight="none">
        <div className="flex flex-col gap-3 w-full">
          {me ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg font-bold text-ui-text tabular-nums">
                #{me.rank}
              </span>
              <Score score={me.score} category={category} className="text-sm" />
            </div>
          ) : (
            <span className="text-xs text-ui-text-muted">Not ranked</span>
          )}
          <XpBar
            level={level}
            tier={tier}
            xp_into_level={xp_into_level}
            xp_for_next_level={xp_for_next_level}
            is_max_level={is_max_level}
            variant="compact"
          />
        </div>
      </RightSideWrapper>
    </div>
  );
}

function LeaderboardsPage() {
  return (
    <>
      <title>Leaderboards &middot; UpFler</title>
      <DashboardBase
        main={<LeaderboardsMainSection />}
        right={<LeaderboardsRightSection />}
      />
    </>
  );
}

export default LeaderboardsPage;

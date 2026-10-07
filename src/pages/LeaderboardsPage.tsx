import { useState } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { CardItem, RightSideWrapper } from "@/shared/components";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { FollowButton } from "@/shared/components/Button";
import XpBar from "@/features/gamification/components/XpBar";
import { UnderlineTabs, SegmentedToggle, type TabItem } from "@/shared/components/Tabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { StreakBadge, Badge } from "@/shared/components/Badge";
import {
  FaCrown,
  FaMedal,
  FaClock,
  FaArrowUp,
  FaGem,
} from "react-icons/fa";

type LeaderboardCategory = "xp" | "streaks" | "tasks" | "learnings";
type TimeFrame = "this_week" | "this_month" | "all_time";

interface LeaderboardUser {
  rank: number;
  username: string;
  name: string;
  avatarUrl?: string;
  level: number;
  score: number;
  scoreUnit: string;
  streakDays: number;
  league: "Master" | "Diamond" | "Platinum" | "Gold";
  isCurrentUser?: boolean;
}

const MOCK_LEADERBOARD_DATA: Record<LeaderboardCategory, LeaderboardUser[]> = {
  xp: [
    {
      rank: 1,
      username: "elena_code",
      name: "Elena Rostova",
      level: 28,
      score: 5420,
      scoreUnit: "XP",
      streakDays: 48,
      league: "Master",
    },
    {
      rank: 2,
      username: "dev_marcus",
      name: "Marcus Vance",
      level: 25,
      score: 4890,
      scoreUnit: "XP",
      streakDays: 39,
      league: "Master",
    },
    {
      rank: 3,
      username: "sophia_h",
      name: "Sophia Huang",
      level: 24,
      score: 4310,
      scoreUnit: "XP",
      streakDays: 31,
      league: "Diamond",
    },
    {
      rank: 4,
      username: "liam_zen",
      name: "Liam O'Connor",
      level: 22,
      score: 3980,
      scoreUnit: "XP",
      streakDays: 27,
      league: "Diamond",
    },
    {
      rank: 5,
      username: "alex_chen",
      name: "Alex Chen",
      level: 21,
      score: 3620,
      scoreUnit: "XP",
      streakDays: 24,
      league: "Diamond",
    },
    {
      rank: 6,
      username: "maya_craft",
      name: "Maya Patel",
      level: 19,
      score: 3150,
      scoreUnit: "XP",
      streakDays: 19,
      league: "Diamond",
    },
    {
      rank: 7,
      username: "anubhavchoubey",
      name: "Anubhav Choubey",
      level: 18,
      score: 2840,
      scoreUnit: "XP",
      streakDays: 14,
      league: "Diamond",
      isCurrentUser: true,
    },
    {
      rank: 8,
      username: "james_k",
      name: "James Kim",
      level: 17,
      score: 2590,
      scoreUnit: "XP",
      streakDays: 16,
      league: "Platinum",
    },
    {
      rank: 9,
      username: "clara_fit",
      name: "Clara Davis",
      level: 16,
      score: 2340,
      scoreUnit: "XP",
      streakDays: 12,
      league: "Platinum",
    },
    {
      rank: 10,
      username: "ryan_dev",
      name: "Ryan Brooks",
      level: 15,
      score: 2110,
      scoreUnit: "XP",
      streakDays: 10,
      league: "Platinum",
    },
  ],
  streaks: [
    {
      rank: 1,
      username: "elena_code",
      name: "Elena Rostova",
      level: 28,
      score: 184,
      scoreUnit: "Days",
      streakDays: 184,
      league: "Master",
    },
    {
      rank: 2,
      username: "marcus_vance",
      name: "Marcus Vance",
      level: 25,
      score: 142,
      scoreUnit: "Days",
      streakDays: 142,
      league: "Master",
    },
    {
      rank: 3,
      username: "alex_chen",
      name: "Alex Chen",
      level: 21,
      score: 96,
      scoreUnit: "Days",
      streakDays: 96,
      league: "Diamond",
    },
    {
      rank: 4,
      username: "sophia_h",
      name: "Sophia Huang",
      level: 24,
      score: 75,
      scoreUnit: "Days",
      streakDays: 75,
      league: "Diamond",
    },
    {
      rank: 5,
      username: "maya_craft",
      name: "Maya Patel",
      level: 19,
      score: 58,
      scoreUnit: "Days",
      streakDays: 58,
      league: "Diamond",
    },
    {
      rank: 6,
      username: "anubhavchoubey",
      name: "Anubhav Choubey",
      level: 18,
      score: 14,
      scoreUnit: "Days",
      streakDays: 14,
      league: "Diamond",
      isCurrentUser: true,
    },
    {
      rank: 7,
      username: "james_k",
      name: "James Kim",
      level: 17,
      score: 12,
      scoreUnit: "Days",
      streakDays: 12,
      league: "Platinum",
    },
  ],
  tasks: [
    {
      rank: 1,
      username: "sophia_h",
      name: "Sophia Huang",
      level: 24,
      score: 128,
      scoreUnit: "Tasks",
      streakDays: 31,
      league: "Master",
    },
    {
      rank: 2,
      username: "elena_code",
      name: "Elena Rostova",
      level: 28,
      score: 114,
      scoreUnit: "Tasks",
      streakDays: 48,
      league: "Master",
    },
    {
      rank: 3,
      username: "dev_marcus",
      name: "Marcus Vance",
      level: 25,
      score: 98,
      scoreUnit: "Tasks",
      streakDays: 39,
      league: "Diamond",
    },
    {
      rank: 4,
      username: "anubhavchoubey",
      name: "Anubhav Choubey",
      level: 18,
      score: 82,
      scoreUnit: "Tasks",
      streakDays: 14,
      league: "Diamond",
      isCurrentUser: true,
    },
    {
      rank: 5,
      username: "liam_zen",
      name: "Liam O'Connor",
      level: 22,
      score: 74,
      scoreUnit: "Tasks",
      streakDays: 27,
      league: "Diamond",
    },
  ],
  learnings: [
    {
      rank: 1,
      username: "dev_marcus",
      name: "Marcus Vance",
      level: 25,
      score: 34,
      scoreUnit: "Notes",
      streakDays: 39,
      league: "Master",
    },
    {
      rank: 2,
      username: "elena_code",
      name: "Elena Rostova",
      level: 28,
      score: 29,
      scoreUnit: "Notes",
      streakDays: 48,
      league: "Master",
    },
    {
      rank: 3,
      username: "anubhavchoubey",
      name: "Anubhav Choubey",
      level: 18,
      score: 22,
      scoreUnit: "Notes",
      streakDays: 14,
      league: "Diamond",
      isCurrentUser: true,
    },
    {
      rank: 4,
      username: "sophia_h",
      name: "Sophia Huang",
      level: 24,
      score: 18,
      scoreUnit: "Notes",
      streakDays: 31,
      league: "Diamond",
    },
  ],
};

function LeaderboardsMainSection() {
  const [category, setCategory] = useState<LeaderboardCategory>("xp");
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("this_week");
  const [followedUsers, setFollowedUsers] = useState<Record<string, boolean>>({});

  const toggleFollow = (username: string) => {
    setFollowedUsers((prev) => ({ ...prev, [username]: !prev[username] }));
  };

  const users = MOCK_LEADERBOARD_DATA[category] || [];
  const top1 = users[0];
  const top2 = users[1];
  const top3 = users[2];
  const restUsers = users.slice(3);
  const currentUser = users.find((u) => u.isCurrentUser);

  const categoryTabs: TabItem<LeaderboardCategory>[] = [
    { key: "xp", label: "Weekly XP" },
    { key: "streaks", label: "Habit Streaks" },
    { key: "tasks", label: "Tasks Done" },
    { key: "learnings", label: "Learnings Logged" },
  ];

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Page Header */}
      <PageHeader
        title="Leaderboards"
        actions={
          <SegmentedToggle<TimeFrame>
            options={[
              { key: "this_week", label: "This Week" },
              { key: "this_month", label: "This Month" },
              { key: "all_time", label: "All Time" },
            ]}
            activeKey={timeFrame}
            onChange={setTimeFrame}
            size="sm"
          />
        }
      />

      {/* Shared UnderlineTabs */}
      <UnderlineTabs<LeaderboardCategory>
        tabs={categoryTabs}
        activeKey={category}
        onChange={setCategory}
        size="sm"
      />

      {/* Top 3 Podium (Streamlined & Compact) */}
      {/* Top 3 Podium (Creative Pixel Avatar Showcase) */}
      {top1 && top2 && top3 && (
        <div className="p-4 sm:p-5 rounded-xl border border-ui-border/70 bg-ui-surface/60 flex flex-col items-center justify-center gap-3 shadow-2xs">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end w-full max-w-lg mx-auto pt-2 pb-1">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center gap-2 text-center order-1 group">
              <div className="relative">
                <UserAvatar
                  username={top2.username}
                  name={top2.name}
                  src={top2.avatarUrl}
                  size={64}
                  shape="squircle"
                  className="border-2 border-slate-300/40 shadow-[0_0_16px_rgba(203,213,225,0.12)] bg-ui-surface-overlay group-hover:scale-105 transition-transform duration-200"
                />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-300 text-slate-950 font-bold text-[10px] flex items-center justify-center border-2 border-ui-surface shadow-xs">
                  2
                </span>
              </div>
              <div className="flex flex-col items-center min-w-0 w-full px-1">
                <span className="text-xs font-semibold text-ui-text truncate max-w-full">
                  {top2.name}
                </span>
                <span className="text-[11px] text-ui-text-muted truncate">
                  @{top2.username} &bull; Lvl {top2.level}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-full">
                <span className="text-xs sm:text-sm font-bold text-ui-text tabular-nums">
                  {top2.score.toLocaleString()}{" "}
                  <span className="text-[10px] text-ui-text-muted font-normal">
                    {top2.scoreUnit}
                  </span>
                </span>
                <Badge variant="default" pill size="xs" icon={<FaMedal size={8} />}>
                  Silver
                </Badge>
              </div>
              {/* Stepped Pedestal Shelf */}
              <div className="w-full h-7 rounded-t-lg bg-ui-surface-overlay/50 border-t border-x border-ui-border/60 flex items-center justify-center text-[10px] font-bold text-slate-400/90 tracking-wider">
                2ND
              </div>
            </div>

            {/* Rank 1 (Gold / Champion - Center & Towering) */}
            <div className="flex flex-col items-center gap-2 text-center order-2 -mt-4 group">
              <div className="relative">
                {/* Floating Champion Crown */}
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.6)]">
                  <FaCrown size={20} />
                </div>
                <UserAvatar
                  username={top1.username}
                  name={top1.name}
                  src={top1.avatarUrl}
                  size={80}
                  shape="squircle"
                  className="border-2 border-amber-400/60 ring-4 ring-amber-400/15 shadow-[0_0_28px_rgba(245,158,11,0.25)] bg-ui-surface-overlay group-hover:scale-105 transition-transform duration-200"
                />
                <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-ui-surface shadow-xs">
                  1
                </span>
              </div>
              <div className="flex flex-col items-center min-w-0 w-full px-1">
                <span className="text-sm font-bold text-ui-text truncate max-w-full">
                  {top1.name}
                </span>
                <span className="text-[11px] text-ui-text-muted truncate">
                  @{top1.username} &bull; Lvl {top1.level}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-full">
                <span className="text-sm sm:text-base font-black text-ui-text tabular-nums">
                  {top1.score.toLocaleString()}{" "}
                  <span className="text-[11px] text-amber-400 font-bold">
                    {top1.scoreUnit}
                  </span>
                </span>
                <Badge variant="accent-subtle" pill size="xs" icon={<FaCrown size={8} />}>
                  Champion
                </Badge>
              </div>
              {/* Stepped Pedestal Shelf */}
              <div className="w-full h-11 rounded-t-lg bg-amber-500/10 border-t border-x border-amber-400/30 flex items-center justify-center text-xs font-black text-amber-400 tracking-wider shadow-2xs">
                1ST
              </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center gap-2 text-center order-3 group">
              <div className="relative">
                <UserAvatar
                  username={top3.username}
                  name={top3.name}
                  src={top3.avatarUrl}
                  size={64}
                  shape="squircle"
                  className="border-2 border-amber-700/40 shadow-[0_0_16px_rgba(180,83,9,0.12)] bg-ui-surface-overlay group-hover:scale-105 transition-transform duration-200"
                />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-700 text-amber-100 font-bold text-[10px] flex items-center justify-center border-2 border-ui-surface shadow-xs">
                  3
                </span>
              </div>
              <div className="flex flex-col items-center min-w-0 w-full px-1">
                <span className="text-xs font-semibold text-ui-text truncate max-w-full">
                  {top3.name}
                </span>
                <span className="text-[11px] text-ui-text-muted truncate">
                  @{top3.username} &bull; Lvl {top3.level}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-full">
                <span className="text-xs sm:text-sm font-bold text-ui-text tabular-nums">
                  {top3.score.toLocaleString()}{" "}
                  <span className="text-[10px] text-ui-text-muted font-normal">
                    {top3.scoreUnit}
                  </span>
                </span>
                <Badge variant="default" pill size="xs" icon={<FaMedal size={8} />}>
                  Bronze
                </Badge>
              </div>
              {/* Stepped Pedestal Shelf */}
              <div className="w-full h-5 rounded-t-lg bg-ui-surface-overlay/30 border-t border-x border-ui-border/50 flex items-center justify-center text-[10px] font-bold text-amber-700/80 tracking-wider">
                3RD
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current User Standings Banner */}
      {currentUser && (
        <CardItem
          variant="highlighted"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-overlay/90 border border-ui-border/80 text-ui-text font-bold text-xs flex items-center justify-center shadow-2xs shrink-0">
              #{currentUser.rank}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-ui-text truncate">
                You are #{currentUser.rank} in {currentUser.league} League!
              </span>
              <span className="text-[11px] text-ui-text-muted truncate">
                {currentUser.score.toLocaleString()} {currentUser.scoreUnit} earned &bull; Top 5% this week
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-ui-surface-overlay/80 border border-ui-border/70 text-ui-text-secondary self-start sm:self-auto shrink-0">
            <FaArrowUp size={8} className="text-ui-accent" />
            <span>Promotion Zone (+120 XP to #{currentUser.rank - 1})</span>
          </div>
        </CardItem>
      )}

      {/* Full Leaderboard Table */}
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between px-1 pt-1">
          <span className="text-xs font-bold text-ui-text-muted uppercase tracking-wider">
            Division Standings
          </span>
          <span className="text-[11px] text-ui-text-muted">
            Updated hourly
          </span>
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          {restUsers.map((user) => {
            const isFollowing = Boolean(followedUsers[user.username]);
            return (
              <CardItem
                key={user.username}
                variant={user.isCurrentUser ? "highlighted" : "default"}
                className="flex items-center justify-between gap-3"
              >
                {/* Left: Rank & User */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`w-6 text-center font-bold text-xs shrink-0 tabular-nums ${
                      user.isCurrentUser ? "text-ui-text" : "text-ui-text-muted"
                    }`}
                  >
                    #{user.rank}
                  </span>
                  <UserAvatar
                    username={user.username}
                    name={user.name}
                    src={user.avatarUrl}
                    size={32}
                  />
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-semibold text-ui-text truncate">
                        {user.name}
                      </span>
                      {user.isCurrentUser && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-ui-surface-overlay/80 border border-ui-border/80 text-ui-text-muted leading-none">
                          YOU
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-ui-text-muted truncate">
                      @{user.username} &bull; Lvl {user.level}
                    </span>
                  </div>
                </div>

                {/* Right: Streak & Score & Shared FollowButton */}
                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                  <StreakBadge streak={user.streakDays} size="xs" />

                  <div className="text-right flex flex-col min-w-16">
                    <span className="text-xs font-bold text-ui-text tabular-nums leading-tight">
                      {user.score.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-ui-text-muted font-medium leading-none">
                      {user.scoreUnit}
                    </span>
                  </div>

                  {!user.isCurrentUser && (
                    <FollowButton
                      isFollowing={isFollowing}
                      onToggle={() => toggleFollow(user.username)}
                      size="xs"
                      className="hidden sm:flex"
                    />
                  )}
                </div>
              </CardItem>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LeaderboardsRightSection() {
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Current League Card */}
      <RightSideWrapper heading="League Division" count="Div 4" maxHeight="none">
        <div className="flex flex-col gap-2.5 text-xs w-full">
          <CardItem className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center text-ui-accent shrink-0 shadow-2xs">
              <FaGem size={13} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-xs text-ui-text truncate">
                Diamond League
              </span>
              <span className="text-[11px] text-ui-text-muted truncate">
                Division 4 of 5 &bull; Top 5% Builders
              </span>
            </div>
          </CardItem>

          {/* Shared XpBar */}
          <XpBar
            level={18}
            tier="Diamond Tier"
            level_name="Promotion Progress"
            xp_into_level={2840}
            xp_for_next_level={3500}
            is_max_level={false}
            variant="compact"
          />

          <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-ui-border/60 text-ui-text font-medium">
            <span>Top 5 Finish</span>
            <span className="flex items-center gap-1.5 text-ui-text">
              <FaArrowUp size={8} className="text-ui-text" />
              <span>Promote to Master</span>
              <FaCrown size={9} className="text-amber-400/80" />
            </span>
          </div>
        </div>
      </RightSideWrapper>

      {/* Season Countdown */}
      <RightSideWrapper heading="Season 4 Countdown" count="Active" maxHeight="none">
        <CardItem className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center text-ui-accent shrink-0 shadow-2xs">
              <FaClock size={11} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-ui-text truncate">
                Weekly Reset
              </span>
              <span className="text-[11px] text-ui-text-muted truncate">
                Sunday midnight UTC
              </span>
            </div>
          </div>
          <span className="text-xs font-bold text-ui-text px-2 py-1 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 tabular-nums shrink-0">
            3d : 14h : 28m
          </span>
        </CardItem>
      </RightSideWrapper>

      {/* Scoring Guide */}
      <RightSideWrapper heading="How XP is Scored" count="Guide" maxHeight="none">
        <div className="flex flex-col gap-1.5 w-full">
          {[
            { title: "Daily habit checked off", xp: "+50 XP" },
            { title: "Daily streak bonus", xp: "+20 XP/d" },
            { title: "Task completed", xp: "+30 XP" },
            { title: "Insight / learning logged", xp: "+40 XP" },
          ].map((rule) => (
            <CardItem
              key={rule.title}
              className="flex items-center justify-between gap-2"
            >
              <span className="text-xs text-ui-text-muted truncate">
                {rule.title}
              </span>
              <span className="text-xs font-bold text-ui-accent shrink-0 tabular-nums">
                {rule.xp}
              </span>
            </CardItem>
          ))}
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

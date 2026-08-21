import { useState } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import FollowButton from "@/shared/components/Button/FollowButton";
import XpBar from "@/features/gamification/components/XpBar";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  FaCrown,
  FaFire,
  FaMedal,
  FaClock,
  FaArrowUp,
  FaInfoCircle,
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
    <div className="w-full flex flex-col gap-5">
      {/* Page Header */}
      <PageHeader
        title="Leaderboards"
        actions={
          <div className="flex items-center bg-ui-surface border border-ui-border p-1 rounded-xl shrink-0">
            {(
              [
                { id: "this_week", label: "This Week" },
                { id: "this_month", label: "This Month" },
                { id: "all_time", label: "All Time" },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeFrame(tf.id)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                  timeFrame === tf.id
                    ? "bg-ui-bold text-ui-text-inverse font-semibold shadow-2xs"
                    : "text-ui-text-muted hover:text-ui-text"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        }
      />

      {/* Shared UnderlineTabs */}
      <UnderlineTabs<LeaderboardCategory>
        tabs={categoryTabs}
        activeKey={category}
        onChange={setCategory}
        size="sm"
      />

      {/* Top 3 Podium */}
      {top1 && top2 && top3 && (
        <div className="p-5 sm:p-6 rounded-3xl border border-ui-border bg-ui-surface-raised flex flex-col items-center justify-center gap-4 shadow-2xs relative overflow-hidden">
          <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end w-full max-w-lg mx-auto pt-4 pb-2">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center gap-2 text-center order-1">
              <div className="relative">
                <UserAvatar
                  username={top2.username}
                  name={top2.name}
                  src={top2.avatarUrl}
                  size="lg"
                  className="border-2 border-slate-300 shadow-md"
                />
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 text-xs font-black flex items-center justify-center border border-ui-surface shadow-xs">
                  2
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs sm:text-sm font-bold text-ui-text-heading line-clamp-1">
                  {top2.name}
                </span>
                <span className="text-[11px] text-ui-text-muted">
                  @{top2.username}
                </span>
              </div>
              <div className="w-full bg-ui-surface border border-ui-border rounded-2xl py-3 px-2 flex flex-col items-center gap-1 shadow-2xs">
                <span className="text-xs sm:text-sm font-extrabold text-ui-text">
                  {top2.score.toLocaleString()}{" "}
                  <span className="text-[10px] text-ui-text-muted font-normal">
                    {top2.scoreUnit}
                  </span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400 font-semibold flex items-center gap-1">
                  <FaMedal size={9} /> Silver
                </span>
              </div>
            </div>

            {/* Rank 1 (Gold - Center & Elevated) */}
            <div className="flex flex-col items-center gap-2 text-center order-2 -mt-4">
              <div className="relative">
                <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-amber-400">
                  <FaCrown size={20} />
                </div>
                <UserAvatar
                  username={top1.username}
                  name={top1.name}
                  src={top1.avatarUrl}
                  size="xl"
                  className="border-3 border-amber-400 shadow-lg ring-4 ring-amber-400/20"
                />
                <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-400 text-amber-950 text-xs font-black flex items-center justify-center border-2 border-ui-surface shadow-md">
                  1
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs sm:text-sm font-black text-ui-text-heading line-clamp-1">
                  {top1.name}
                </span>
                <span className="text-[11px] text-ui-text-muted">
                  @{top1.username}
                </span>
              </div>
              <div className="w-full bg-linear-to-b from-amber-500/15 to-amber-500/5 border border-amber-500/30 rounded-2xl py-3 px-2 flex flex-col items-center gap-1 shadow-sm">
                <span className="text-sm sm:text-base font-black text-ui-text">
                  {top1.score.toLocaleString()}{" "}
                  <span className="text-xs text-amber-500 font-bold">
                    {top1.scoreUnit}
                  </span>
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500 text-amber-950 font-bold flex items-center gap-1 shadow-2xs">
                  <FaCrown size={9} /> Champion
                </span>
              </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center gap-2 text-center order-3">
              <div className="relative">
                <UserAvatar
                  username={top3.username}
                  name={top3.name}
                  src={top3.avatarUrl}
                  size="lg"
                  className="border-2 border-amber-700 shadow-md"
                />
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-amber-700 text-amber-100 text-xs font-black flex items-center justify-center border border-ui-surface shadow-xs">
                  3
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs sm:text-sm font-bold text-ui-text-heading line-clamp-1">
                  {top3.name}
                </span>
                <span className="text-[11px] text-ui-text-muted">
                  @{top3.username}
                </span>
              </div>
              <div className="w-full bg-ui-surface border border-ui-border rounded-2xl py-3 px-2 flex flex-col items-center gap-1 shadow-2xs">
                <span className="text-xs sm:text-sm font-extrabold text-ui-text">
                  {top3.score.toLocaleString()}{" "}
                  <span className="text-[10px] text-ui-text-muted font-normal">
                    {top3.scoreUnit}
                  </span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-700/15 text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
                  <FaMedal size={9} /> Bronze
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current User Standings Banner */}
      {currentUser && (
        <div className="p-3.5 rounded-2xl border border-ui-accent/40 bg-ui-accent/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-ui-accent text-ui-accent-contrast font-black text-xs flex items-center justify-center shadow-2xs">
              #{currentUser.rank}
            </div>
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-bold text-ui-text-heading">
                You are #{currentUser.rank} in {currentUser.league} League!
              </span>
              <span className="text-xs text-ui-text-muted">
                {currentUser.score.toLocaleString()} {currentUser.scoreUnit} earned &bull; Top 5% this week
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto text-xs font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl">
            <FaArrowUp size={10} />
            <span>Promotion Zone (+120 XP to #{currentUser.rank - 1})</span>
          </div>
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-ui-border pb-2.5">
          <span className="text-xs font-bold text-ui-text-heading uppercase tracking-wide">
            Division Standings
          </span>
          <span className="text-[11px] text-ui-text-muted">
            Updated hourly
          </span>
        </div>

        <div className="flex flex-col divide-y divide-ui-border">
          {restUsers.map((user) => {
            const isFollowing = Boolean(followedUsers[user.username]);
            return (
              <div
                key={user.username}
                className={`py-2.5 px-2 flex items-center justify-between gap-3 rounded-xl transition-colors ${
                  user.isCurrentUser ? "bg-ui-accent/10 font-bold" : "hover:bg-ui-hover"
                }`}
              >
                {/* Left: Rank & User */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 text-center font-bold text-xs text-ui-text-muted">
                    #{user.rank}
                  </span>
                  <UserAvatar
                    username={user.username}
                    name={user.name}
                    src={user.avatarUrl}
                    size="sm"
                  />
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-semibold text-ui-text line-clamp-1">
                        {user.name}
                      </span>
                      {user.isCurrentUser && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-ui-accent text-ui-accent-contrast font-bold">
                          YOU
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-ui-text-muted">
                      @{user.username} &bull; Lvl {user.level}
                    </span>
                  </div>
                </div>

                {/* Right: Streak & Score & Shared FollowButton */}
                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-1 text-xs text-amber-500 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-lg">
                    <FaFire size={10} />
                    <span>{user.streakDays}d</span>
                  </div>

                  <div className="text-right flex flex-col">
                    <span className="text-xs sm:text-sm font-bold text-ui-text">
                      {user.score.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-ui-text-muted font-medium">
                      {user.scoreUnit}
                    </span>
                  </div>

                  {!user.isCurrentUser && (
                    <FollowButton
                      isFollowing={isFollowing}
                      onToggle={() => toggleFollow(user.username)}
                      size="sm"
                      className="hidden sm:flex"
                    />
                  )}
                </div>
              </div>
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
      <RightSideWrapper heading="League Division" maxHeight="none">
        <div className="flex flex-col gap-3 text-xs w-full">
          <div className="p-3 rounded-xl border border-ui-accent/30 bg-ui-accent/5 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-ui-accent text-ui-accent-contrast flex items-center justify-center text-base shadow-2xs shrink-0">
              💎
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm text-ui-text">Diamond League</span>
              <span className="text-[11px] text-ui-text-muted">
                Division 4 of 5 &bull; Top 5% Builders
              </span>
            </div>
          </div>

          {/* Shared XpBar */}
          <XpBar
            xp={2840}
            required_xp={3500}
            level={18}
            tier="Diamond Tier"
            level_name="Promotion Progress"
            variant="compact"
          />

          <div className="flex flex-col gap-1 text-[11px] text-ui-text-muted border-t border-ui-border pt-2.5">
            <div className="flex items-center justify-between text-emerald-500 font-semibold">
              <span>Top 5 Finish</span>
              <span>Promote to Master 👑</span>
            </div>
            <div className="flex items-center justify-between text-ui-text-muted">
              <span>Ranks 6 - 20</span>
              <span>Maintain Diamond 💎</span>
            </div>
            <div className="flex items-center justify-between text-rose-500">
              <span>Bottom 5 Finish</span>
              <span>Relegate to Platinum 🥇</span>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      {/* Season Countdown */}
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2 shadow-2xs">
        <div className="flex items-center gap-2">
          <FaClock className="text-amber-500 text-sm" />
          <span className="text-xs font-bold text-ui-text-heading">
            Season 4 Countdown
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-ui-surface border border-ui-border text-center flex flex-col gap-0.5">
          <span className="text-sm font-black text-ui-text tracking-wide">
            3d : 14h : 28m
          </span>
          <span className="text-[10px] text-ui-text-muted">
            Resets every Sunday at midnight UTC
          </span>
        </div>
      </div>

      {/* Scoring Guide */}
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2 shadow-2xs">
        <div className="flex items-center gap-2">
          <FaInfoCircle className="text-ui-accent text-sm" />
          <span className="text-xs font-bold text-ui-text-heading">
            How XP is Scored
          </span>
        </div>
        <div className="flex flex-col gap-1.5 text-[11px] text-ui-text-secondary pt-0.5">
          <div className="flex items-center justify-between">
            <span>Daily habit checked off</span>
            <span className="font-bold text-ui-text">+50 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Daily streak bonus</span>
            <span className="font-bold text-amber-500">+20 XP/day</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Task completed</span>
            <span className="font-bold text-ui-text">+30 XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Insight / learning logged</span>
            <span className="font-bold text-ui-text">+40 XP</span>
          </div>
        </div>
      </div>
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

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { UserInfo, SocialProfile, Interest } from "../types/userInfo";
import type { UserHabitProgress, TemplateData } from "../types/habits";
import fetchUserInfo from "../services/fetchUserInfo";
import RightSideWrapper from "../components/Dashboard/common/RightSideWrapper";
import { ProgressItem } from "../components/Dashboard/DashboardHome/TodaysProgress";
import { HabitTemplateSmall } from "../components/Dashboard/Habits/RightSection";

function HabitProgress({ user_habits }: { user_habits: UserHabitProgress[] }) {
  return (
    <div className="w-19/20 flex flex-col items-center justify-center align-middle mx-auto">
      {user_habits.map((habit: UserHabitProgress) => (
        <div className="w-full" key={habit.template_id}>
          <ProgressItem
            name={habit.name}
            value={habit.value}
            target_value={habit.target_value}
            unit_abbreviation={habit.unit_abbreviation}
          />
        </div>
      ))}
    </div>
  );
}

function UserTemplates({
  habit_templates,
}: {
  habit_templates: TemplateData[];
}) {
  return (
    <div className="flex flex-col gap-2">
      {habit_templates.length === 0 ? (
        <div>No templates found.</div>
      ) : (
        habit_templates.map((tpl) => (
          <HabitTemplateSmall
            key={tpl.id}
            name={tpl.name}
            template_id={tpl.id}
            category={tpl.category_name}
            icon_url={tpl.icon_url}
          />
        ))
      )}
    </div>
  );
}

function UserPageRightSection({
  user_habits,
  habit_templates,
  is_owner,
}: {
  user_habits: UserHabitProgress[];
  habit_templates: TemplateData[];
  is_owner: boolean;
}) {
  return (
    <div className="flex flex-col w-[30%]">
      {is_owner && (
        <div className="flex gap-2 mb-4">
          <Link
            to="/dashboard"
            className="flex-1 text-center px-3 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
          >
            Edit Profile
          </Link>
          <Link
            to="/habits"
            className="flex-1 text-center px-3 py-2 text-sm font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            Manage Habits
          </Link>
        </div>
      )}
      <RightSideWrapper heading="Habits Progress">
        <HabitProgress user_habits={user_habits} />
      </RightSideWrapper>
      <RightSideWrapper heading="Habit Templates">
        <UserTemplates habit_templates={habit_templates} />
      </RightSideWrapper>
    </div>
  );
}

function SocialProfiles({ profiles }: { profiles: SocialProfile[] }) {
  if (profiles.length === 0)
    return (
      <p className="text-sm text-zinc-500 italic">No social profiles linked.</p>
    );
  return (
    <div className="flex flex-wrap gap-2">
      {profiles.map((profile: SocialProfile) => (
        <a
          key={profile.id}
          href={profile.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1 text-sm rounded-full border border-zinc-300 dark:border-zinc-700 text-blue-600 dark:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
        >
          {profile.platform}
        </a>
      ))}
    </div>
  );
}

function InterestChips({ interests }: { interests: Interest[] }) {
  if (interests.length === 0)
    return <p className="text-sm text-zinc-500 italic">No interests added.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {interests.map((interest: Interest) => (
        <span
          key={interest.id}
          className="px-3 py-1 text-sm rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
        >
          {interest.name}
        </span>
      ))}
    </div>
  );
}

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
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium">Level {level}</span>
        <span className="text-zinc-500 dark:text-zinc-400">
          {level_name} &middot; {tier}
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full"
          style={{ width: `${percent}%`, transition: "width 0.3s" }}
        />
      </div>
      <div className="mt-1 text-xs text-zinc-500">
        {xp} / {required_xp || "?"} XP
      </div>
    </div>
  );
}

function UserPageMainSection({ userInfo }: { userInfo: UserInfo }) {
  return (
    <div className="flex flex-col gap-5 w-[70%] pr-6">
      {/* Profile header */}
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xl font-semibold overflow-hidden shrink-0">
          {userInfo.avatar_url ? (
            <img
              src={userInfo.avatar_url}
              alt={userInfo.username}
              className="h-full w-full object-cover"
            />
          ) : (
            userInfo.name?.slice(0, 2).toUpperCase()
          )}
        </div>
        <div>
          <div className="text-xl font-bold">
            {userInfo.name || userInfo.username}
          </div>
          <div className="text-zinc-500 dark:text-zinc-400">
            @{userInfo.username}
          </div>
          <div className="flex flex-row gap-4 text-zinc-500 dark:text-zinc-400">
            <Link to={`/u/${userInfo.username}/followers`}>
              Followers {userInfo.followers}
            </Link>
            <Link to={`/u/${userInfo.username}/following`}>
              Following {userInfo.following}
            </Link>
          </div>
          {userInfo.country_code && (
            <div className="text-sm text-zinc-400">{userInfo.country_code}</div>
          )}
        </div>
      </div>

      {/* XP */}
      <XpBar
        xp={userInfo.xp_status.xp}
        required_xp={userInfo.xp_status.required_xp}
        level={userInfo.xp_status.level}
        level_name={userInfo.xp_status.level_name}
        tier={userInfo.xp_status.tier}
      />

      {/* Bio */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
          Bio
        </div>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          {userInfo.bio || <span className="italic">No bio provided.</span>}
        </p>
      </div>

      {/* Interests */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Interests
        </div>
        <InterestChips interests={userInfo.interests ?? []} />
      </div>

      {/* Social Profiles */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Social Profiles
        </div>
        <SocialProfiles profiles={userInfo.social_profiles ?? []} />
      </div>
    </div>
  );
}

function UserPage() {
  const { username } = useParams<{ username: string }>();
  console.log(username);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);

  useEffect(() => {
    if (!username) return;
    fetchUserInfo(username)
      .then((data) => setUserInfo(data))
      .catch(() => setUserInfo(null));
  }, [username]);

  if (!userInfo) {
    return <div>User not found.</div>;
  }

  const xp_required = userInfo.xp_status?.required_xp ?? 0;
  const xp_current = userInfo.xp_status?.xp ?? 0;
  const xp_percent = xp_required
    ? Math.min(100, Math.round((xp_current / xp_required) * 100))
    : 0;
  console.log(xp_percent);
  const is_owner = Boolean(userInfo.mine);
  const user_habits = userInfo.user_progress;
  const user_habit_templates = userInfo.habit_templates;

  return (
    <div className="flex flex-row w-full">
      <UserPageMainSection userInfo={userInfo} />
      <UserPageRightSection
        is_owner={is_owner}
        user_habits={user_habits}
        habit_templates={user_habit_templates}
      />
    </div>
  );
}

export default UserPage;

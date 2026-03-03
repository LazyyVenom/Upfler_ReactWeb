import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { UserInfo, Interest } from "../types/userInfo";
import type { UserHabitProgress, TemplateData } from "../types/habits";
import fetchUserInfo from "../services/fetchUserInfo";
import RightSideWrapper from "../components/Dashboard/common/RightSideWrapper";
import { ProgressItem } from "../components/Dashboard/DashboardHome/TodaysProgress";
import { HabitTemplateSmall } from "../components/Dashboard/Habits/RightSection";
import SocialProfiles from "../components/SocialProfiles";
import { BsThreeDots } from "react-icons/bs";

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
    <div className="flex flex-col w-[30%] border border-zinc-200 dark:border-zinc-700 p-4 ml-4 rounded-2xl">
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

function UserPageMainSection({
  userInfo,
  is_owner,
}: {
  userInfo: UserInfo;
  is_owner: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 w-[70%] p-6 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
      {/* Profile header */}
      <div className="flex flex-row items-center justify-between w-full">
        <div className="flex flex-row items-center justify-start gap-6 w-full">
          <div className="h-28 w-28 rounded-full flex items-center justify-center overflow-hidden shrink-0 bg-zinc-700 dark:bg-zinc-200">
            <img
              src={userInfo.avatar_url}
              alt={userInfo.username}
              className="h-full w-full object-cover"
              draggable="false"
            />
          </div>
          <div className="flex flex-col w-[50%]">
            <div className="text-3xl font-bold">{userInfo.name}</div>
            <div className="text-md text-zinc-500 dark:text-zinc-400">
              @{userInfo.username}
            </div>
            <div className="flex flex-row gap-3 text-md text-zinc-500 dark:text-zinc-400">
              <Link
                to={`/u/${userInfo.username}/followers`}
                className="hover:text-zinc-800 dark:hover:text-zinc-200 transition"
              >
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {userInfo.followers}
                </span>{" "}
                Followers
              </Link>
              <div className="text-zinc-300 dark:text-zinc-500">|</div>
              <Link
                to={`/u/${userInfo.username}/following`}
                className="hover:text-zinc-800 dark:hover:text-zinc-200 transition"
              >
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {userInfo.following}
                </span>{" "}
                Following
              </Link>
            </div>
            <div className="w-full mt-2">
              <XpBar
                xp={userInfo.xp_status.xp}
                required_xp={userInfo.xp_status.required_xp}
                level={userInfo.xp_status.level}
                level_name={userInfo.xp_status.level_name}
                tier={userInfo.xp_status.tier}
              />
            </div>
          </div>
        </div>
        <div>
          {!is_owner && (
            <div className="flex flex-row justify-around">
              <button className="px-4 py-1.5 text-sm rounded-xl text-white dark:text-black bg-zinc-600 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-300 transition">
                Follow
              </button>
              <button className="px-4 py-1.5 text-sm rounded-xl border border-zinc-500 hover:bg-zinc-200 dark:border-zinc-400 dark:hover:bg-zinc-600 transition">
                Compare
              </button>
              <button
                className="h-8 w-8 flex items-center justify-center rounded-full  border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition"
                title="More options"
                aria-label="More options"
              >
                <BsThreeDots />
              </button>
            </div>
          )}
          <SocialProfiles profiles={userInfo.social_profiles ?? []} />
        </div>
      </div>

      {/* Bio */}
      <div>
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          {userInfo.bio || <span className="italic">---</span>}
        </p>
      </div>

      {/* Interests */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Interests
        </div>
        <InterestChips interests={userInfo.interests ?? []} />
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
      <UserPageMainSection userInfo={userInfo} is_owner={is_owner} />
      <UserPageRightSection
        is_owner={is_owner}
        user_habits={user_habits}
        habit_templates={user_habit_templates}
      />
    </div>
  );
}

export default UserPage;

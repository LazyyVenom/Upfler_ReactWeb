import SocialProfiles from "../../components/SocialProfiles";
import { BsThreeDots } from "react-icons/bs";
import { DarkButton, OutlineButton } from "../../components/UI/Buttons";
import XpBar from "../../components/UserProfilePage/XpBar";
import InterestChips from "../../components/UserProfilePage/InterestsChips";
import type { UserGoal, UserInfo } from "../../types/userInfo";
import { Link } from "react-router-dom";
import PublishingTypeBadge from "../UI/PublishingTypeBadge";

function UserGoals({
  goals,
  is_owner,
}: {
  goals: UserGoal[];
  is_owner: boolean;
}) {
  if (goals.length === 0)
    return <p className="text-sm text-zinc-500 italic">No goals set.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {goals.map((goal) => (
        <li
          key={goal.id}
          className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 shrink-0" />
          <span className="flex-1">{goal.title}</span>
          {is_owner && goal.publishing_type && (
            <PublishingTypeBadge publishing_type={goal.publishing_type} />
          )}
        </li>
      ))}
    </ul>
  );
}

function UserPageMainSection({
  userInfo,
  is_owner,
  goals,
  youFollow,
  followsYou,
  onFollow,
  onUnfollow,
}: {
  userInfo: UserInfo;
  is_owner: boolean;
  goals: UserGoal[];
  youFollow: boolean;
  followsYou: boolean;
  onFollow: () => void;
  onUnfollow: () => void;
}) {
  const followLabel = youFollow
    ? "Following"
    : followsYou
      ? "Follow Back"
      : "Follow";
  return (
    <div className="flex flex-col gap-4 w-[70%] p-6 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
      {/* Profile header */}
      <div className="flex flex-row items-center justify-between w-full">
        <div className="flex flex-row items-center justify-start gap-6 min-w-3/5">
          <div className="h-28 w-28 rounded-full flex items-center justify-center overflow-hidden shrink-0 bg-zinc-700 dark:bg-zinc-200">
            <img
              src={userInfo.avatar_url}
              alt={userInfo.username}
              className="h-full w-full object-cover"
              draggable="false"
            />
          </div>
          <div className="flex flex-col flex-1 min-w-0">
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
        <div className="flex flex-col items-center gap-3 shrink-0">
          {!is_owner ? (
            <div className="flex flex-row items-center gap-2">
              <DarkButton
                isActive={youFollow}
                onClick={youFollow ? onUnfollow : onFollow}
                className="w-32"
              >
                {followLabel}
              </DarkButton>
              <OutlineButton>Compare</OutlineButton>
              <button
                className="h-8 w-8 flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition"
                title="More options"
                aria-label="More options"
              >
                <BsThreeDots />
              </button>
            </div>
          ) : (
            <Link
              to={`/u/${userInfo.username}/edit`}
              className="px-4 py-1.5 text-sm font-medium rounded-xl border border-zinc-300 dark:border-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
            >
              Edit Profile
            </Link>
          )}
          <SocialProfiles profiles={userInfo.social_profiles ?? []} />
        </div>
      </div>

      <div className="flex flex-col gap-2 mt-2">
        {/* Bio */}
        {userInfo.bio && (
          <div className="p-4 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
            <div className="text-lg">Bio</div>
            <p className="text-md text-zinc-700 dark:text-zinc-300">
              {userInfo.bio}
            </p>
          </div>
        )}

        {/* Interests */}
        {userInfo.interests.length !== 0 && (
          <div className="flex flex-col p-4 gap-2 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
            <div className="text-lg">Interests</div>
            <InterestChips interests={userInfo.interests ?? []} />
          </div>
        )}

        {/* Goals */}
        {goals.length !== 0 && (
          <div className="flex flex-col p-4 gap-2 border border-zinc-200 dark:border-zinc-700 rounded-2xl">
            <div className="text-lg">Goals</div>
            <UserGoals goals={goals} is_owner={is_owner} />
          </div>
        )}
      </div>
    </div>
  );
}

export default UserPageMainSection;

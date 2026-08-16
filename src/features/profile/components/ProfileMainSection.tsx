import SocialProfiles from "@/features/social/components/SocialProfiles";
import { BsThreeDots } from "react-icons/bs";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import XpBar from "@/features/gamification/components/XpBar";
import InterestChips from "@/features/profile/components/InterestsChips";
import type { UserGoal, UserInfo } from "@/features/profile/types/userInfo";
import { Link } from "react-router-dom";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";

function UserGoals({
  goals,
  is_owner,
}: {
  goals: UserGoal[];
  is_owner: boolean;
}) {
  if (goals.length === 0)
    return <p className="text-sm text-ui-text-muted italic">No goals set.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {goals.map((goal) => (
        <li
          key={goal.id}
          className="flex items-center gap-2 text-sm text-ui-text-secondary"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ui-text-muted shrink-0" />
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
    <div className="flex flex-col gap-4 w-[70%] p-6 border border-ui-border rounded-2xl">
      {/* Profile header */}
      <div className="flex flex-row items-center justify-between w-full">
        <div className="flex flex-row items-center justify-start gap-6 min-w-3/5">
          <div className="h-28 w-28 rounded-full flex items-center justify-center overflow-hidden shrink-0 bg-ui-bold">
            <img
              src={userInfo.avatar_url}
              alt={userInfo.username}
              className="h-full w-full object-cover"
              draggable="false"
            />
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <div className="text-3xl font-bold">{userInfo.name}</div>
            <div className="text-md text-ui-text-muted">
              @{userInfo.username}
            </div>
            <div className="flex flex-row gap-3 text-md text-ui-text-muted">
              <Link
                to={`/u/${userInfo.username}/followers`}
                className="hover:text-ui-text transition"
              >
                <span className="font-semibold text-ui-text">
                  {userInfo.followers}
                </span>{" "}
                Followers
              </Link>
              <div className="text-ui-text-faded">|</div>
              <Link
                to={`/u/${userInfo.username}/following`}
                className="hover:text-ui-text transition"
              >
                <span className="font-semibold text-ui-text">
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
                className="h-8 w-8 flex items-center justify-center rounded-full border border-ui-border hover:bg-ui-hover text-ui-text-secondary transition"
                title="More options"
                aria-label="More options"
              >
                <BsThreeDots />
              </button>
            </div>
          ) : (
            <Link
              to={`/u/${userInfo.username}/edit`}
              className="px-4 py-1.5 text-sm font-medium rounded-xl border border-ui-border-bold hover:bg-ui-hover transition"
            >
              Edit Profile
            </Link>
          )}
          <SocialProfiles profiles={userInfo.social_profiles ?? []} />
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-2">
        {/* Bio */}
        {userInfo.bio && (
          <div className="p-4 border border-ui-border rounded-2xl">
            <div className="text-lg font-semibold text-ui-text-heading">
              Bio
            </div>
            <p className="text-sm text-ui-text-secondary mt-1">
              {userInfo.bio}
            </p>
          </div>
        )}

        {/* Appearance & Theme (for profile owner) */}
        {is_owner && (
          <div className="flex flex-col p-4 gap-3 border border-ui-border rounded-2xl bg-ui-surface">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-ui-text-heading">
                Appearance & Theme
              </span>
              <ThemeToggle />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-ui-text-muted">
                Accent Color
              </span>
              <AccentPicker />
            </div>
          </div>
        )}

        {/* Interests */}
        {userInfo.interests.length !== 0 && (
          <div className="flex flex-col p-4 gap-2 border border-ui-border rounded-2xl">
            <div className="text-lg font-semibold text-ui-text-heading">
              Interests
            </div>
            <InterestChips interests={userInfo.interests ?? []} />
          </div>
        )}

        {/* Goals */}
        {goals.length !== 0 && (
          <div className="flex flex-col p-4 gap-2 border border-ui-border rounded-2xl">
            <div className="text-lg font-semibold text-ui-text-heading">
              Goals
            </div>
            <UserGoals goals={goals} is_owner={is_owner} />
          </div>
        )}
      </div>
    </div>
  );
}

export default UserPageMainSection;

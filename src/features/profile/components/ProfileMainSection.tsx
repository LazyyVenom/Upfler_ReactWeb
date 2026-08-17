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
import { FaCheckCircle, FaPalette, FaBullseye, FaQuoteLeft } from "react-icons/fa";

function UserGoals({
  goals,
  is_owner,
}: {
  goals: UserGoal[];
  is_owner: boolean;
}) {
  if (goals.length === 0)
    return (
      <p className="text-xs text-ui-text-muted italic py-2">
        No active goals declared yet.
      </p>
    );

  return (
    <div className="flex flex-col gap-2">
      {goals.map((goal) => (
        <div
          key={goal.id}
          className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-ui-border bg-ui-surface-raised"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FaCheckCircle className="text-ui-accent text-xs shrink-0" />
            <span className="text-xs font-medium text-ui-text truncate">
              {goal.title}
            </span>
          </div>
          {is_owner && goal.publishing_type && (
            <PublishingTypeBadge publishing_type={goal.publishing_type} />
          )}
        </div>
      ))}
    </div>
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

  const getInitials = (n: string) => {
    const parts = n.trim().split(" ");
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return n.slice(0, 2).toUpperCase() || "UP";
  };

  return (
    <div className="flex-1 min-w-0 h-full rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-7 overflow-y-auto shadow-2xs flex flex-col gap-5">
      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-ui-border">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full border-2 border-ui-border bg-ui-surface-raised flex items-center justify-center font-bold text-lg text-ui-text shrink-0 overflow-hidden shadow-2xs">
            {userInfo.avatar_url ? (
              <img
                src={userInfo.avatar_url}
                alt={userInfo.username}
                className="h-full w-full object-cover"
                draggable="false"
              />
            ) : (
              <span>{getInitials(userInfo.name || userInfo.username)}</span>
            )}
          </div>

          <div className="flex flex-col min-w-0 flex-1 gap-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold text-ui-text-heading truncate">
                {userInfo.name || `@${userInfo.username}`}
              </h1>
              <span className="text-xs text-ui-text-muted">
                @{userInfo.username}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-ui-text-muted">
              <Link
                to={`/u/${userInfo.username}/followers`}
                className="hover:text-ui-text transition-colors"
              >
                <span className="font-semibold text-ui-text">
                  {userInfo.followers}
                </span>{" "}
                Followers
              </Link>
              <span className="text-ui-border-bold">&middot;</span>
              <Link
                to={`/u/${userInfo.username}/following`}
                className="hover:text-ui-text transition-colors"
              >
                <span className="font-semibold text-ui-text">
                  {userInfo.following}
                </span>{" "}
                Following
              </Link>
            </div>

            {/* Compact XP Progress under header */}
            {userInfo.xp_status && (
              <div className="w-full max-w-md mt-1">
                <XpBar
                  xp={userInfo.xp_status.xp}
                  required_xp={userInfo.xp_status.required_xp}
                  level={userInfo.xp_status.level}
                  level_name={userInfo.xp_status.level_name}
                  tier={userInfo.xp_status.tier}
                />
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons & Socials */}
        <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
          {!is_owner ? (
            <div className="flex items-center gap-2">
              <DarkButton
                isActive={youFollow}
                onClick={youFollow ? onUnfollow : onFollow}
                className="px-4 py-1.5 text-xs"
              >
                {followLabel}
              </DarkButton>
              <OutlineButton className="px-3 py-1.5 text-xs">
                Compare
              </OutlineButton>
              <button
                className="h-8 w-8 flex items-center justify-center rounded-xl border border-ui-border hover:bg-ui-hover text-ui-text-muted transition-colors cursor-pointer"
                title="More options"
                aria-label="More options"
              >
                <BsThreeDots />
              </button>
            </div>
          ) : (
            <Link
              to={`/u/${userInfo.username}/edit`}
              className="px-4 py-1.5 text-xs font-semibold rounded-xl border border-ui-border bg-ui-surface-raised hover:bg-ui-hover text-ui-text transition-colors shadow-2xs"
            >
              Edit Profile
            </Link>
          )}

          {userInfo.social_profiles && userInfo.social_profiles.length > 0 && (
            <SocialProfiles profiles={userInfo.social_profiles} />
          )}
        </div>
      </div>

      {/* Profile Details Sections */}
      <div className="flex flex-col gap-4">
        {/* Bio */}
        {userInfo.bio && (
          <div className="p-4 border border-ui-border rounded-2xl bg-ui-surface-raised flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-ui-text-heading">
              <FaQuoteLeft className="text-ui-accent text-2xs" />
              <span>About</span>
            </div>
            <p className="text-xs text-ui-text leading-relaxed">
              {userInfo.bio}
            </p>
          </div>
        )}

        {/* Appearance & Theme (for profile owner) */}
        {is_owner && (
          <div className="flex flex-col p-4 gap-3 border border-ui-border rounded-2xl bg-ui-surface-raised">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaPalette className="text-ui-accent text-xs" />
                <span className="text-xs font-semibold text-ui-text-heading">
                  Appearance & Theme
                </span>
              </div>
              <ThemeToggle />
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-xs text-ui-text-muted">Accent Color</span>
              <AccentPicker />
            </div>
          </div>
        )}

        {/* Interests */}
        {userInfo.interests && userInfo.interests.length > 0 && (
          <div className="flex flex-col p-4 gap-2.5 border border-ui-border rounded-2xl bg-ui-surface-raised">
            <span className="text-xs font-semibold text-ui-text-heading">
              Interests & Focus Areas
            </span>
            <InterestChips interests={userInfo.interests} />
          </div>
        )}

        {/* Goals */}
        {goals && goals.length > 0 && (
          <div className="flex flex-col p-4 gap-3 border border-ui-border rounded-2xl bg-ui-surface-raised">
            <div className="flex items-center gap-2">
              <FaBullseye className="text-ui-accent text-xs" />
              <span className="text-xs font-semibold text-ui-text-heading">
                Current Goals
              </span>
            </div>
            <UserGoals goals={goals} is_owner={is_owner} />
          </div>
        )}
      </div>
    </div>
  );
}

export default UserPageMainSection;

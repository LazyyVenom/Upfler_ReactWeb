import SocialProfiles from "@/features/social/components/SocialProfiles";
import { FollowButton } from "@/shared/components/Button";
import XpBar from "@/features/gamification/components/XpBar";
import InterestChips from "@/features/profile/components/InterestsChips";
import { UserAvatar } from "@/features/avatar";
import type {
  UserGoal,
  UserInfo,
  UserLearning,
} from "@/features/profile/types/userInfo";
import { UserPostsList } from "@/features/social/components/UserPostsList";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import SafetyMenu from "@/features/moderation/components/SafetyMenu";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import LearningCard from "@/features/learnings/components/LearningCard";
import {
  FaCheckCircle,
  FaBullseye,
  FaQuoteLeft,
  FaLightbulb,
} from "react-icons/fa";

function countryName(code: string | null): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? null;
  } catch {
    return null;
  }
}

function UserGoals({
  goals,
  is_owner,
}: {
  goals: UserGoal[];
  is_owner: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      {goals.map((goal) => (
        <div
          key={goal.id}
          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-ui-border bg-ui-surface-raised"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FaCheckCircle className="text-ui-accent text-sm shrink-0" />
            <span className="text-sm font-medium text-ui-text truncate">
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
  learnings,
  youFollow,
  followsYou,
  onFollow,
  onUnfollow,
}: {
  userInfo: UserInfo;
  is_owner: boolean;
  goals: UserGoal[];
  learnings: UserLearning[];
  youFollow: boolean;
  followsYou: boolean;
  onFollow: () => Promise<void>;
  onUnfollow: () => Promise<void>;
}) {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  return (
    <div className="w-full lg:flex-1 min-w-0 lg:h-full rounded-2xl border border-ui-border bg-ui-surface p-4 sm:p-6 lg:p-7 lg:overflow-y-auto shadow-2xs flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-ui-border">
        <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto sm:flex-1">
          <UserAvatar
            src={userInfo.avatar_url}
            username={userInfo.username}
            name={userInfo.name}
            size={76}
          />

          <div className="flex flex-col min-w-0 flex-1 gap-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold text-ui-text-heading truncate">
                {userInfo.name || `@${userInfo.username}`}
              </h1>
              <span className="text-sm text-ui-text-muted">
                @{userInfo.username}
              </span>
              {countryName(userInfo.country_code) && (
                <span className="text-sm text-ui-text-muted">
                  &middot; {countryName(userInfo.country_code)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm text-ui-text-muted">
              <Link
                to={`/u/${userInfo.username}/followers`}
                className="hover:text-ui-text transition-colors"
              >
                <span className="font-bold text-ui-text">
                  {userInfo.followers}
                </span>{" "}
                Followers
              </Link>
              <span className="text-ui-border-bold">&middot;</span>
              <Link
                to={`/u/${userInfo.username}/following`}
                className="hover:text-ui-text transition-colors"
              >
                <span className="font-bold text-ui-text">
                  {userInfo.following}
                </span>{" "}
                Following
              </Link>
            </div>

            {userInfo.xp_status && (
              <div className="w-full max-w-md mt-1">
                <XpBar
                  level={userInfo.xp_status.level}
                  level_name={userInfo.xp_status.level_name}
                  tier={userInfo.xp_status.tier}
                  xp_into_level={userInfo.xp_status.xp_into_level}
                  xp_for_next_level={userInfo.xp_status.xp_for_next_level}
                  is_max_level={userInfo.xp_status.is_max_level}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
          {!is_owner ? (
            <div className="flex items-center gap-2">
              <FollowButton
                isFollowing={youFollow}
                followsYou={followsYou}
                onToggle={youFollow ? onUnfollow : onFollow}
              />
              {isLoggedIn && <SafetyMenu username={userInfo.username} variant="outline" />}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/you"
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-ui-border bg-ui-surface-raised hover:bg-ui-hover text-ui-text transition-colors shadow-2xs cursor-pointer"
              >
                Edit Profile
              </Link>
            </div>
          )}

          {userInfo.social_profiles && userInfo.social_profiles.length > 0 && (
            <SocialProfiles profiles={userInfo.social_profiles} />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {userInfo.bio && (
          <div className="p-5 border border-ui-border rounded-2xl bg-ui-surface-raised flex flex-col gap-2 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-ui-text-heading">
              <FaQuoteLeft className="text-ui-accent text-xs" />
              <span>About</span>
            </div>
            <p className="text-sm text-ui-text leading-relaxed">
              {userInfo.bio}
            </p>
          </div>
        )}

        {userInfo.interests && userInfo.interests.length > 0 && (
          <div className="flex flex-col p-5 gap-3 border border-ui-border rounded-2xl bg-ui-surface-raised shadow-2xs">
            <span className="text-sm font-semibold text-ui-text-heading">
              Interests & Focus Areas
            </span>
            <InterestChips interests={userInfo.interests} />
          </div>
        )}

        {goals && goals.length > 0 && (
          <div className="flex flex-col p-5 gap-3.5 border border-ui-border rounded-2xl bg-ui-surface-raised shadow-2xs">
            <div className="flex items-center gap-2">
              <FaBullseye className="text-ui-accent text-sm" />
              <span className="text-sm font-semibold text-ui-text-heading">
                Current Goals
              </span>
            </div>
            <UserGoals goals={goals} is_owner={is_owner} />
          </div>
        )}

        {learnings.length > 0 && (
          <div className="flex flex-col p-5 gap-3.5 border border-ui-border rounded-2xl bg-ui-surface-raised shadow-2xs">
            <div className="flex items-center gap-2">
              <FaLightbulb className="text-ui-accent text-sm" />
              <span className="text-sm font-semibold text-ui-text-heading">
                Learnings
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {learnings.map((item) => (
                <LearningCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  takeaway={item.takeaway}
                  category={item.category}
                  createdAt={item.created_at}
                  clamp
                  actions={
                    is_owner && item.publishing_type ? (
                      <PublishingTypeBadge
                        publishing_type={item.publishing_type}
                      />
                    ) : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}

        <UserPostsList username={userInfo.username} />
      </div>
    </div>
  );
}

export default UserPageMainSection;

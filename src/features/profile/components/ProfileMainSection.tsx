import SocialProfiles from "@/features/social/components/SocialProfiles";
import { FollowButton } from "@/shared/components/Button";
import XpBar from "@/features/gamification/components/XpBar";
import InterestChips from "@/features/profile/components/InterestsChips";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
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
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import ProfileSetupChecklist, {
  type ProfileSetupStep,
} from "@/features/profile/components/ProfileSetupChecklist";
import ProfileEmptyState from "@/features/profile/components/ProfileEmptyState";
import {
  FaCheckCircle,
  FaBullseye,
  FaQuoteLeft,
  FaLightbulb,
} from "react-icons/fa";
import { countryName } from "@/shared/utils/countries";

const SECTION_CLASS =
  "flex flex-col pt-5 border-t border-ui-border lg:p-5 lg:border lg:rounded-2xl lg:bg-ui-surface-raised lg:shadow-2xs";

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
  hasHabits,
  hasSideContent,
  youFollow,
  followsYou,
  onFollow,
  onUnfollow,
}: {
  userInfo: UserInfo;
  is_owner: boolean;
  goals: UserGoal[];
  learnings: UserLearning[];
  hasHabits: boolean;
  hasSideContent: boolean;
  youFollow: boolean;
  followsYou: boolean;
  onFollow: () => Promise<void>;
  onUnfollow: () => Promise<void>;
}) {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const hasPosts = useSocialFeedStore(
    (s) => s.userPostsKey === userInfo.username && s.userPostsTotal > 0,
  );
  const postsKnown = useSocialFeedStore(
    (s) => s.userPostsKey === userInfo.username && !s.userPostsLoading,
  );
  const hasInterests = userInfo.interests.length > 0;
  const hasProfileContent =
    Boolean(userInfo.bio) ||
    hasInterests ||
    goals.length > 0 ||
    learnings.length > 0 ||
    hasSideContent;
  const setupSteps: ProfileSetupStep[] = [
    { key: "bio", label: "Write a short bio", hint: "Tell people what you're working on", to: "/you", done: Boolean(userInfo.bio) },
    { key: "interests", label: "Pick your interests", hint: "Find people who care about the same things", to: "/you", done: hasInterests },
    { key: "habit", label: "Adopt your first habit", hint: "Start a streak you can share", to: "/habits", done: hasHabits },
    { key: "post", label: "Share your first post", hint: "A win, a learning or a milestone", to: "/home", done: hasPosts },
  ];
  const postsEmptyState =
    !is_owner && !hasProfileContent ? (
      <ProfileEmptyState name={userInfo.name || `@${userInfo.username}`} />
    ) : null;

  return (
    <div className="w-full lg:flex-1 min-w-0 lg:h-full px-4 pt-5 pb-6 sm:px-6 lg:p-7 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface lg:overflow-y-auto lg:shadow-2xs flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 lg:pb-5 lg:border-b lg:border-ui-border">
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

        <div className="flex flex-col items-stretch sm:items-end gap-3 sm:gap-2.5 w-full sm:w-auto shrink-0">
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
                className="flex-1 sm:flex-none text-center min-h-10 flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl border border-ui-border bg-ui-surface-raised hover:bg-ui-hover text-ui-text transition-colors shadow-2xs cursor-pointer"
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

      <div className="flex flex-col gap-5 lg:gap-4">
        {is_owner &&
          (postsKnown || setupSteps.some((step) => step.key !== "post" && !step.done)) && (
            <ProfileSetupChecklist steps={setupSteps} />
          )}

        {userInfo.bio && (
          <section className={`${SECTION_CLASS} gap-2`}>
            <div className="flex items-center gap-2 text-sm font-semibold text-ui-text-heading">
              <FaQuoteLeft className="text-ui-accent text-xs" />
              <span>About</span>
            </div>
            <p className="text-sm text-ui-text leading-relaxed">
              {userInfo.bio}
            </p>
          </section>
        )}

        {hasInterests && (
          <section className={`${SECTION_CLASS} gap-3`}>
            <span className="text-sm font-semibold text-ui-text-heading">
              Interests & Focus Areas
            </span>
            <InterestChips interests={userInfo.interests} />
          </section>
        )}

        {goals && goals.length > 0 && (
          <section className={`${SECTION_CLASS} gap-3.5`}>
            <div className="flex items-center gap-2">
              <FaBullseye className="text-ui-accent text-sm" />
              <span className="text-sm font-semibold text-ui-text-heading">
                Current Goals
              </span>
            </div>
            <UserGoals goals={goals} is_owner={is_owner} />
          </section>
        )}

        {learnings.length > 0 && (
          <section className={`${SECTION_CLASS} gap-3.5`}>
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
          </section>
        )}

        <UserPostsList username={userInfo.username} emptyState={postsEmptyState} />
      </div>
    </div>
  );
}

export default UserPageMainSection;

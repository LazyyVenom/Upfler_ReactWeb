import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import type { UserInfo } from "@/features/profile/types/userInfo";
import fetchUserInfo from "@/features/profile/services/userProfileApi";
import { dropUserProfilePrefetch, primeUserProfile } from "@/core/session/primeSession";
import { flattenPublished } from "@/shared/utils/publishTypeHandler";
import UserPageMainSection from "@/features/profile/components/ProfileMainSection";
import UserPageRightSection from "@/features/profile/components/ProfileRightSection";
import {
  FailureView,
  failureKindFromError,
  isMissingError,
  type FailureKind,
} from "@/shared/components/Failure";
import { followUser, unfollowUser } from "@/features/social/services/socialApi";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useLoginRedirect } from "@/features/auth/hooks/useLoginRedirect";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl } from "@/shared/seo/site";
import { isUsername } from "@/core/api/path";

function profileDescription(userInfo: UserInfo, habitNames: string[]): string {
  if (userInfo.bio) return userInfo.bio;
  const level = userInfo.xp_status ? ` Level ${userInfo.xp_status.level}.` : "";
  const habits = habitNames.length > 0 ? ` Tracking ${habitNames.slice(0, 3).join(", ")}.` : "";
  return `See ${userInfo.name || `@${userInfo.username}`}'s habits, streaks and progress on UpFler.${level}${habits}`;
}

function UserProfile({ username }: { username: string }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [youFollow, setYouFollow] = useState(false);
  const [followsYou, setFollowsYou] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const requireLogin = useLoginRedirect();

  useEffect(() => {
    let isCancelled = false;

    primeUserProfile(username);
    fetchUserInfo(username)
      .then((data) => {
        if (!isCancelled) {
          setUserInfo(data);
          setYouFollow(Boolean(data.you_follow));
          setFollowsYou(Boolean(data.follows_you));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMissingError(err)) dropUserProfilePrefetch(username);
        if (!isCancelled) {
          setUserInfo(null);
          setFailure(isMissingError(err) ? "notFound" : failureKindFromError(err));
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [username, attempt, isLoggedIn]);

  const user_habits = userInfo ? flattenPublished(userInfo.user_progress) : [];
  const displayName = userInfo ? userInfo.name || userInfo.username : "";
  usePageMeta(
    userInfo
      ? {
          title: `${displayName} (@${userInfo.username}) \u00b7 UpFler`,
          description: profileDescription(userInfo, user_habits.map((h) => h.name)),
          path: `/u/${userInfo.username}`,
          type: "profile",
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            url: absoluteUrl(`/u/${userInfo.username}`),
            mainEntity: {
              "@type": "Person",
              name: displayName,
              alternateName: `@${userInfo.username}`,
              identifier: userInfo.username,
              ...(userInfo.bio ? { description: userInfo.bio } : {}),
              interactionStatistic: [
                {
                  "@type": "InteractionCounter",
                  interactionType: "https://schema.org/FollowAction",
                  userInteractionCount: userInfo.followers,
                },
              ],
            },
          },
        }
      : null,
  );

  const handleFollow = useCallback(async () => {
    if (!isLoggedIn) {
      requireLogin();
      return;
    }
    setYouFollow(true);
    setUserInfo((prev) =>
      prev ? { ...prev, followers: prev.followers + 1 } : prev,
    );
    try {
      await followUser(username, "profile");
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not follow user") });
      setYouFollow(false);
      setUserInfo((prev) =>
        prev ? { ...prev, followers: prev.followers - 1 } : prev,
      );
    }
  }, [username, isLoggedIn, requireLogin]);

  const handleUnfollow = useCallback(async () => {
    setYouFollow(false);
    setUserInfo((prev) =>
      prev ? { ...prev, followers: Math.max(0, prev.followers - 1) } : prev,
    );
    try {
      await unfollowUser(username, "profile");
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not unfollow user") });
      setYouFollow(true);
      setUserInfo((prev) =>
        prev ? { ...prev, followers: prev.followers + 1 } : prev,
      );
    }
  }, [username]);

  if (loading) {
    return (
      <div className="w-full flex-1 lg:h-full">
        <SkeletonList count={4} lines={3} />
      </div>
    );
  }

  if (!userInfo) {
    return (
      <FailureView
        variant="panel"
        kind={failure ?? "notFound"}
        onRetry={() => {
          setFailure(null);
          setLoading(true);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  const is_owner = Boolean(userInfo.mine);
  const user_habit_templates = userInfo.habit_templates;
  const goals = flattenPublished(userInfo.goals);
  const tasks = flattenPublished(userInfo.tasks);
  const learnings = flattenPublished(userInfo.learnings ?? {}).sort(
    (a, b) => b.created_at.localeCompare(a.created_at),
  );

  return (
    <>
      <UserPageMainSection
        userInfo={userInfo}
        is_owner={is_owner}
        goals={goals}
        learnings={learnings}
        hasHabits={user_habits.length > 0}
        hasSideContent={
          user_habits.length > 0 || user_habit_templates.length > 0 || tasks.length > 0
        }
        youFollow={youFollow}
        followsYou={followsYou}
        onFollow={handleFollow}
        onUnfollow={handleUnfollow}
      />
      <UserPageRightSection
        username={userInfo.username}
        is_owner={is_owner}
        user_habits={user_habits}
        habit_templates={user_habit_templates}
        tasks={tasks}
      />
    </>
  );
}

function UserPage() {
  const { username = "" } = useParams<{ username: string }>();
  if (!isUsername(username)) return <FailureView variant="panel" kind="notFound" />;
  return <UserProfile key={username} username={username} />;
}

export default UserPage;

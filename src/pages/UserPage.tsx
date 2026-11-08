import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import type { UserInfo } from "@/features/profile/types/userInfo";
import fetchUserInfo from "@/features/profile/services/userProfileApi";
import { flattenPublished } from "@/shared/utils/publishTypeHandler";
import UserPageMainSection from "@/features/profile/components/ProfileMainSection";
import UserPageRightSection from "@/features/profile/components/ProfileRightSection";
import { Button } from "@/shared/components/Button";
import { followUser, unfollowUser } from "@/features/social/services/socialApi";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";

function UserProfile({ username }: { username: string }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [youFollow, setYouFollow] = useState(false);
  const [followsYou, setFollowsYou] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCancelled = false;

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
        if (!isCancelled) {
          setUserInfo(null);
          setFailed(!(axios.isAxiosError(err) && err.response?.status === 404));
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [username, attempt]);

  const handleFollow = useCallback(async () => {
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
  }, [username]);

  const handleUnfollow = useCallback(async () => {
    setYouFollow(false);
    setUserInfo((prev) =>
      prev ? { ...prev, followers: Math.max(0, prev.followers - 1) } : prev,
    );
    try {
      await unfollowUser(username);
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
      <div className="flex-1 h-full">
        <SkeletonList count={4} lines={3} />
      </div>
    );
  }

  if (!userInfo && failed) {
    return (
      <div className="flex-1 h-full rounded-2xl border border-ui-border bg-ui-surface flex flex-col gap-2 items-center justify-center text-xs text-ui-text-muted">
        <span>Could not load profile.</span>
        <Button size="xs" variant="outline" onClick={() => {
            setFailed(false);
            setLoading(true);
            setAttempt((n) => n + 1);
          }}>
          Retry
        </Button>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="flex-1 h-full rounded-2xl border border-ui-border bg-ui-surface flex items-center justify-center text-xs text-ui-text-muted">
        User not found.
      </div>
    );
  }

  const is_owner = Boolean(userInfo.mine);
  const user_habits = flattenPublished(userInfo.user_progress);
  const user_habit_templates = userInfo.habit_templates;
  const goals = flattenPublished(userInfo.goals);
  const tasks = flattenPublished(userInfo.tasks);
  const learnings = flattenPublished(userInfo.learnings ?? {}).sort(
    (a, b) => b.created_at.localeCompare(a.created_at),
  );

  return (
    <>
      <title>{`${userInfo.name || userInfo.username} (@${userInfo.username}) \u00b7 UpFler`}</title>
      <UserPageMainSection
        userInfo={userInfo}
        is_owner={is_owner}
        goals={goals}
        learnings={learnings}
        youFollow={youFollow}
        followsYou={followsYou}
        onFollow={handleFollow}
        onUnfollow={handleUnfollow}
      />
      <UserPageRightSection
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
  return <UserProfile key={username} username={username} />;
}

export default UserPage;

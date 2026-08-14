import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import type { UserInfo } from "@/features/profile/types/userInfo";
import fetchUserInfo from "@/features/profile/services/userProfileApi";
import { flattenPublished } from "@/shared/utils/publishTypeHandler";
import UserPageMainSection from "@/features/profile/components/ProfileMainSection";
import UserPageRightSection from "@/features/profile/components/ProfileRightSection";
import { followUser, unfollowUser } from "@/features/social/services/socialApi";

function UserPage() {
  const { username } = useParams<{ username: string }>();
  console.log(username);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [youFollow, setYouFollow] = useState(false);
  const [followsYou, setFollowsYou] = useState(false);

  useEffect(() => {
    if (!username) return;
    fetchUserInfo(username)
      .then((data) => {
        setUserInfo(data);
        setYouFollow(Boolean(data.you_follow));
        setFollowsYou(Boolean(data.follows_you));
      })
      .catch(() => setUserInfo(null));
  }, [username]);

  const handleFollow = useCallback(async () => {
    if (!username) return;
    setYouFollow(true);
    setUserInfo((prev) =>
      prev ? { ...prev, followers: prev.followers + 1 } : prev,
    );
    try {
      await followUser(username);
    } catch {
      setYouFollow(false);
      setUserInfo((prev) =>
        prev ? { ...prev, followers: prev.followers - 1 } : prev,
      );
    }
  }, [username]);

  const handleUnfollow = useCallback(async () => {
    if (!username) return;
    setYouFollow(false);
    setUserInfo((prev) =>
      prev ? { ...prev, followers: Math.max(0, prev.followers - 1) } : prev,
    );
    try {
      await unfollowUser(username);
    } catch {
      setYouFollow(true);
      setUserInfo((prev) =>
        prev ? { ...prev, followers: prev.followers + 1 } : prev,
      );
    }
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
  const user_habits = flattenPublished(userInfo.user_progress);
  const user_habit_templates = userInfo.habit_templates;
  const goals = flattenPublished(userInfo.goals);
  const tasks = flattenPublished(userInfo.tasks);

  return (
    <>
      <title>{`${userInfo.name}`}</title>
      <div className="flex flex-row w-full">
        <UserPageMainSection
          userInfo={userInfo}
          is_owner={is_owner}
          goals={goals}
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
      </div>
    </>
  );
}

export default UserPage;

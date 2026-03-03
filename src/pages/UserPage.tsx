import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { UserInfo } from "../types/userInfo";
import fetchUserInfo from "../services/fetchUserInfo";
import { flattenPublished } from "../utils/publishTypeHandler";
import UserPageMainSection from "../components/UserProfilePage/MainSection";
import UserPageRightSection from "../components/UserProfilePage/RightSection";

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
  const user_habits = flattenPublished(userInfo.user_progress);
  const user_habit_templates = userInfo.habit_templates;
  const goals = flattenPublished(userInfo.goals);
  const tasks = flattenPublished(userInfo.tasks);

  return (
    <div className="flex flex-row w-full">
      <UserPageMainSection
        userInfo={userInfo}
        is_owner={is_owner}
        goals={goals}
      />
      <UserPageRightSection
        is_owner={is_owner}
        user_habits={user_habits}
        habit_templates={user_habit_templates}
        tasks={tasks}
      />
    </div>
  );
}

export default UserPage;

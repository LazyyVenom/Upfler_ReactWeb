import api from "@/core/api/client";
import { endpoints } from "@/core/api/client";
import type { UserInfo } from "@/features/profile/types/userInfo";

async function fetchUserInfo(username: string): Promise<UserInfo> {
  const response = await api.get<UserInfo>(
    `${endpoints.user_profile}/${username}`,
  );
  return response.data;
}

export default fetchUserInfo;

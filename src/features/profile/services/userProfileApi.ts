import { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import type { UserInfo } from "@/features/profile/types/userInfo";

async function fetchUserInfo(username: string): Promise<UserInfo> {
  const response = await getWithPrefetch<UserInfo>(
    `${endpoints.user_profile}/${username}`,
  );
  return response.data;
}

export default fetchUserInfo;

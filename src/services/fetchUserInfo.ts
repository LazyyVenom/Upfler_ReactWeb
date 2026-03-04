import api from "./api";
import { endpoints } from "./api";
import type { UserInfo } from "../types/userInfo";

async function fetchUserInfo(username: string): Promise<UserInfo> {
  const response = await api.get<UserInfo>(`${endpoints.user_profile}/${username}`);
  return response.data;
}

export default fetchUserInfo;

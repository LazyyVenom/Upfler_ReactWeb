import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";
import { apiPath } from "@/core/api/path";

export interface FollowListItem {
  username: string;
  name: string;
  avatar_url: string | null;
  you_follow: boolean;
  follows_you: boolean;
}

export type FollowListMode = "followers" | "following";

export async function listFollows(
  username: string,
  mode: FollowListMode,
  page: number,
  size = 20,
): Promise<Page<FollowListItem>> {
  const res = await api.get<Page<FollowListItem>>(
    apiPath(endpoints.users, username, mode),
    { params: { page, size } },
  );
  return res.data;
}

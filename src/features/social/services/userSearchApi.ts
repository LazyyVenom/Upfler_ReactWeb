import api, { endpoints } from "@/core/api/client";

interface UserSearchResponse {
  username: string;
  first_name: string;
  last_name?: string | null;
  avatar_url?: string | null;
  is_following?: boolean;
}

export interface UserSearchResult {
  username: string;
  name: string;
  avatar_url: string | null;
  is_following: boolean;
}

export async function searchUsers(
  query: string,
  options: { size?: number; signal?: AbortSignal } = {},
): Promise<UserSearchResult[]> {
  const res = await api.get<{ items?: UserSearchResponse[] }>(endpoints.users, {
    params: { query, size: options.size },
    signal: options.signal,
  });
  const items = Array.isArray(res.data?.items) ? res.data.items : [];
  return items.map((u) => ({
    username: u.username,
    name: [u.first_name, u.last_name].filter(Boolean).join(" ") || `@${u.username}`,
    avatar_url: u.avatar_url ?? null,
    is_following: Boolean(u.is_following),
  }));
}

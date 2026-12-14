import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";
import { apiPath } from "@/core/api/path";

export type BookmarkTarget = "POST" | "HABIT_TEMPLATE";

export interface BookmarkItem {
  id: string;
  target_type: BookmarkTarget;
  target_id: string;
  created_at: string;
  title: string | null;
  content: string | null;
  author: { username: string; name: string; avatar_url: string | null } | null;
  category_name: string | null;
}

export async function listBookmarks(params: {
  type?: BookmarkTarget;
  page?: number;
  size?: number;
}): Promise<Page<BookmarkItem>> {
  const res = await api.get<Page<BookmarkItem>>(endpoints.bookmarks, {
    params,
  });
  return res.data;
}

export async function addBookmark(
  type: BookmarkTarget,
  id: string,
): Promise<void> {
  await api.put(apiPath(endpoints.bookmarks, type, id));
}

export async function removeBookmark(
  type: BookmarkTarget,
  id: string,
): Promise<void> {
  await api.delete(apiPath(endpoints.bookmarks, type, id));
}

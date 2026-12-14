import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";
import type { BlockedUser, ReportPayload, ReportTarget } from "../types/moderation";
import { apiPath } from "@/core/api/path";

function reportUrl(target: ReportTarget): string {
  switch (target.kind) {
    case "post":
      return apiPath(endpoints.social_posts, target.postId, "report");
    case "comment":
      return apiPath(endpoints.social_comments, target.commentId, "report");
    case "user":
      return apiPath(endpoints.users, target.username, "report");
  }
}

export async function reportApi(
  target: ReportTarget,
  payload: ReportPayload,
): Promise<void> {
  await api.post(reportUrl(target), payload);
}

export async function blockUserApi(username: string): Promise<void> {
  await api.post(apiPath(endpoints.users, username, "block"));
}

export async function unblockUserApi(username: string): Promise<void> {
  await api.delete(apiPath(endpoints.users, username, "block"));
}

export async function listBlocksApi(
  page: number,
  size = 20,
): Promise<Page<BlockedUser>> {
  const res = await api.get<Page<BlockedUser>>(endpoints.blocks_me, {
    params: { page, size },
  });
  return res.data;
}

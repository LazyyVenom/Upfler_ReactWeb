import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";
import type { BlockedUser, ReportPayload, ReportTarget } from "../types/moderation";

function reportUrl(target: ReportTarget): string {
  switch (target.kind) {
    case "post":
      return `${endpoints.social_posts}/${encodeURIComponent(target.postId)}/report`;
    case "comment":
      return `${endpoints.social_comments}/${encodeURIComponent(target.commentId)}/report`;
    case "user":
      return `${endpoints.users}/${encodeURIComponent(target.username)}/report`;
  }
}

export async function reportApi(
  target: ReportTarget,
  payload: ReportPayload,
): Promise<void> {
  await api.post(reportUrl(target), payload);
}

export async function blockUserApi(username: string): Promise<void> {
  await api.post(`${endpoints.users}/${encodeURIComponent(username)}/block`);
}

export async function unblockUserApi(username: string): Promise<void> {
  await api.delete(`${endpoints.users}/${encodeURIComponent(username)}/block`);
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

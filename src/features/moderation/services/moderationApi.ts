import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";
import type { BlockedUser, ReportPayload, ReportTarget } from "../types/moderation";

function reportUrl(target: ReportTarget): string {
  return target.kind === "post"
    ? `${endpoints.social_posts}/${encodeURIComponent(target.postId)}/report`
    : `${endpoints.users}/${encodeURIComponent(target.username)}/report`;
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

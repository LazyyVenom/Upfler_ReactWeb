import api, { endpoints } from "@/core/api/client";
import { track } from "@/lib/analytics";
import type { CommentList, PostComment } from "../types/comment";
import { apiPath } from "@/core/api/path";

export const COMMENTS_PAGE_SIZE = 50;

function commentsUrl(postId: string): string {
  return apiPath(endpoints.social_posts, postId, "comments");
}

export async function listComments(
  postId: string,
  page: number,
  size = COMMENTS_PAGE_SIZE,
): Promise<CommentList> {
  const res = await api.get<CommentList>(commentsUrl(postId), {
    params: { page, size },
  });
  return {
    items: Array.isArray(res.data?.items) ? res.data.items : [],
    total: res.data?.total ?? 0,
  };
}

export async function createComment(
  postId: string,
  content: string,
): Promise<PostComment> {
  const res = await api.post<PostComment>(commentsUrl(postId), { content });
  track("comment_created", { has_mention: res.data.mentions.length > 0 });
  return res.data;
}

export async function deleteComment(commentId: string): Promise<void> {
  await api.delete(
    apiPath(endpoints.social_comments, commentId),
  );
}

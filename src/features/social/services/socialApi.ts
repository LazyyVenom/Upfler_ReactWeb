import { track } from "@/lib/analytics";
import type { FollowSource } from "@/lib/analyticsEvents";
import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import type {
  FeedPost,
  CreatePostData,
  ReactionType,
  SnapshotData,
} from "../types/feed";
import { PublishingType } from "@/shared/types/publishing_types";
import { apiPath } from "@/core/api/path";

export async function followUser(
  username: string,
  source: FollowSource,
): Promise<void> {
  await api.put(apiPath(endpoints.follow_unfollow, username));
  track("user_followed", { source });
}

export async function unfollowUser(
  username: string,
  source: FollowSource,
): Promise<void> {
  await api.delete(apiPath(endpoints.follow_unfollow, username));
  track("user_unfollowed", { source });
}

interface RawPostResponse {
  id: string;
  user_id: string;
  title?: string | null;
  content: string;
  publishing_type: string;
  created_at: string;
  author: {
    username: string;
    name: string;
    avatar_url?: string | null;
    level: number;
    tier_name: string;
  };
  attachments: {
    id: string;
    attachment_type: "HABIT_LOG" | "LEARNING" | "GOAL" | "TASK";
    habit_log_id?: string | null;
    learning_id?: string | null;
    goal_id?: string | null;
    task_id?: string | null;
    snapshot_data?: SnapshotData | null;
    created_at: string;
  }[];
  reactions: {
    fire: number;
    clap: number;
    rocket: number;
    inspired: number;
  };
  user_reactions: {
    fire: boolean;
    clap: boolean;
    rocket: boolean;
    inspired: boolean;
  };
  is_bookmarked?: boolean;
  comments_count?: number;
  mentions?: string[];
}

function mapRawPostToFeedPost(p: RawPostResponse): FeedPost {
  return {
    id: p.id,
    user: {
      username: p.author.username,
      displayName: p.author.name,
      avatarUrl: p.author.avatar_url,
      level: p.author.level,
      tierName: p.author.tier_name,
    },
    title: p.title,
    content: p.content,
    createdAt: p.created_at,
    publishingType: p.publishing_type as PublishingType,
    attachments: (p.attachments || []).map((att) => ({
      id: att.id,
      attachment_type: att.attachment_type,
      habit_log_id: att.habit_log_id,
      learning_id: att.learning_id,
      goal_id: att.goal_id,
      task_id: att.task_id,
      snapshot_data: att.snapshot_data,
      created_at: att.created_at,
    })),
    reactions: p.reactions || { fire: 0, clap: 0, rocket: 0, inspired: 0 },
    userReactions: p.user_reactions || {},
    isBookmarked: Boolean(p.is_bookmarked),
    commentsCount: p.comments_count ?? 0,
    mentions: p.mentions ?? [],
  };
}

export async function fetchFeedApi(
  filter: string = "all",
  page: number = 1,
  size: number = 20
): Promise<{ items: FeedPost[]; total: number }> {
  const res = await getWithPrefetch<{ items?: RawPostResponse[]; total?: number }>(endpoints.social_feed, {
    params: { filter, page, size },
  });
  return {
    items: (res.data?.items || []).map(mapRawPostToFeedPost),
    total: res.data?.total || 0,
  };
}

export async function fetchUserPostsApi(
  username: string,
  page: number,
  size: number,
  excludePostId?: string
): Promise<{ items: FeedPost[]; total: number }> {
  const res = await getWithPrefetch<{ items?: RawPostResponse[]; total?: number }>(
    apiPath(endpoints.social_users, username, "posts"),
    { params: { page, size, exclude_post_id: excludePostId } }
  );
  return {
    items: (res.data?.items || []).map(mapRawPostToFeedPost),
    total: res.data?.total || 0,
  };
}

export async function fetchPostApi(postId: string): Promise<FeedPost> {
  const res = await api.get<RawPostResponse>(apiPath(endpoints.social_posts, postId));
  return mapRawPostToFeedPost(res.data);
}

export async function createPostApi(data: CreatePostData): Promise<FeedPost> {
  const payload = {
    title: data.title || null,
    content: data.content,
    publishing_type: data.publishingType,
    attachments: (data.attachments || []).map((att) => ({
      attachment_type: att.attachment_type,
      habit_log_id: att.habit_log_id || null,
      learning_id: att.learning_id || null,
      goal_id: att.goal_id || null,
      task_id: att.task_id || null,
      new_learning: att.new_learning || null,
    })),
  };
  const res = await api.post<RawPostResponse>(endpoints.social_posts, payload);
  return mapRawPostToFeedPost(res.data);
}

export async function toggleReactionApi(
  postId: string,
  reactionType: ReactionType
): Promise<{
  post_id: string;
  reaction_type: "FIRE" | "CLAP" | "ROCKET" | "INSPIRED";
  is_active: boolean;
  reactions: { fire: number; clap: number; rocket: number; inspired: number };
  user_reactions: { fire: boolean; clap: boolean; rocket: boolean; inspired: boolean };
}> {
  const res = await api.post<Awaited<ReturnType<typeof toggleReactionApi>>>(apiPath(endpoints.social_posts, postId, "react"), {
    reaction_type: reactionType.toUpperCase(),
  });
  return res.data;
}

export async function deletePostApi(postId: string): Promise<void> {
  await api.delete(apiPath(endpoints.social_posts, postId));
}

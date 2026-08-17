import type { PublishingType } from "@/shared/types/publishing_types";

export type PostType = "habit_log" | "learning" | "goal_milestone" | "progress";

export interface PostUser {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  level: number;
  tierName: string;
}

export interface PostMetadata {
  habitId?: string;
  habitName?: string;
  habitCategory?: string;
  progressValue?: number;
  targetValue?: number;
  unit?: string;
  streakDays?: number;
  xpEarned?: number;
  categoryTag?: string;
  keyTakeaway?: string;
}

export interface PostReactions {
  fire: number;
  clap: number;
  rocket: number;
  inspired: number;
}

export type ReactionType = keyof PostReactions;

export interface FeedPost {
  id: string;
  user: PostUser;
  type: PostType;
  title: string;
  content: string;
  createdAt: string;
  publishingType: PublishingType;
  metadata?: PostMetadata;
  reactions: PostReactions;
  userReactions: Partial<Record<ReactionType, boolean>>;
}

export interface CreatePostData {
  type: PostType;
  title: string;
  content: string;
  publishingType: PublishingType;
  metadata?: PostMetadata;
}

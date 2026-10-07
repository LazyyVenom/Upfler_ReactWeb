import type { PublishingType } from "@/shared/types/publishing_types";

export type AttachmentType = "HABIT_LOG" | "LEARNING" | "GOAL" | "TASK";

export interface HabitLogSnapshot {
  habit_id?: string;
  habit_name?: string;
  category?: string;
  logged_value?: number;
  target_value?: number;
  unit?: string;
  streak_days?: number;
  xp_earned?: number;
}

export interface LearningSnapshot {
  title?: string;
  takeaway?: string;
  category?: string;
}

export interface GoalSnapshot {
  goal_id?: string;
  title?: string;
  target_date?: string;
  xp_points?: number;
  completed?: boolean;
}

export interface TaskSnapshot {
  task_id?: string;
  title?: string;
  priority?: string;
  completed?: boolean;
}

export type SnapshotData = HabitLogSnapshot & LearningSnapshot & GoalSnapshot & TaskSnapshot;

export interface PostAttachment {
  id: string;
  attachment_type: AttachmentType;
  habit_log_id?: string | null;
  learning_id?: string | null;
  goal_id?: string | null;
  task_id?: string | null;
  snapshot_data?: SnapshotData | null;
  created_at?: string;
}

export interface PostUser {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  level: number;
  tierName: string;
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
  title?: string | null;
  content: string;
  createdAt: string;
  publishingType: PublishingType;
  attachments: PostAttachment[];
  reactions: PostReactions;
  userReactions: Partial<Record<ReactionType, boolean>>;
  isBookmarked: boolean;
}

export interface NewLearningInput {
  title: string;
  takeaway: string;
  category?: string;
}

export interface CreateAttachmentInput {
  attachment_type: AttachmentType;
  habit_log_id?: string;
  learning_id?: string;
  goal_id?: string;
  task_id?: string;
  new_learning?: NewLearningInput;
  snapshot_data?: SnapshotData;
}

export interface CreatePostData {
  title?: string;
  content: string;
  publishingType: PublishingType;
  attachments?: CreateAttachmentInput[];
}

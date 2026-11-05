import type { PublishingType } from "@/shared/types/publishing_types";

export type HabitLogSource = "ring" | "row" | "sheet" | "web";
export type FocusSessionMode = "timer" | "stopwatch";
export type LearningSource = "form" | "post";
export type FollowSource = "profile" | "follow_list" | "suggestions";

export interface AnalyticsEvents {
  user_logged_in: { method: "google" };
  habit_logged: { template_id: string; source: HabitLogSource };
  task_created: { has_due_date: boolean };
  task_completed: { task_id: string };
  focus_session_completed: {
    mode: FocusSessionMode;
    duration_min: number;
    habit_attached: boolean;
  };
  post_created: {
    has_attachment: boolean;
    attachment_count: number;
    publishing_type: Lowercase<PublishingType>;
  };
  learning_created: { source: LearningSource };
  goal_created: Record<string, never>;
  user_followed: { source: FollowSource };
  reaction_added: { type: string };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

export const publishingTypeProp = (
  type: PublishingType,
): Lowercase<PublishingType> => type.toLowerCase() as Lowercase<PublishingType>;

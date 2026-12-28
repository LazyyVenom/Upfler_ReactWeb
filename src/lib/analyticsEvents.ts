import type { PublishingType } from "@/shared/types/publishing_types";
import type { SignInFailureKind } from "@/features/auth/store/authStore";

export type HabitLogSource = "ring" | "row" | "sheet" | "web";
export type FocusSessionMode = "timer" | "stopwatch";
export type LearningSource = "form" | "post";
export type FollowSource = "profile" | "follow_list" | "suggestions" | "near";
export type HabitAdoptSource = "detail" | "profile" | "habits" | "home";
export type MentionSurface = "post" | "comment";
export type FailureShownKind =
  | "not_found"
  | "server"
  | "offline"
  | "rate_limited"
  | "crash"
  | "update";
export type CacheClearReason =
  | "rapid_refresh"
  | "logout"
  | "user_switch"
  | "new_build"
  | "expired"
  | "schema";

export interface AnalyticsEvents {
  user_logged_in: { method: "google" };
  sign_in_failed: { method: "google"; kind: SignInFailureKind; reason: string };
  user_logged_out: Record<string, never>;
  app_update_accepted: Record<string, never>;
  cache_cleared: { reason: CacheClearReason };
  habit_adopted: { template_id: string; source: HabitAdoptSource };
  habit_logged: { template_id: string; source: HabitLogSource };
  habit_log_undone: { template_id: string };
  task_created: { has_due_date: boolean };
  task_completed: { task_id: string };
  focus_session_started: { mode: FocusSessionMode; has_habit: boolean };
  focus_session_completed: {
    mode: FocusSessionMode;
    duration_min: number;
    early_stop: boolean;
    has_habit: boolean;
  };
  habit_attached: { surface: "focus"; template_id: string };
  post_created: {
    has_attachment: boolean;
    attachment_count: number;
    publishing_type: Lowercase<PublishingType>;
  };
  learning_created: { source: LearningSource };
  goal_created: Record<string, never>;
  user_followed: { source: FollowSource };
  user_unfollowed: { source: FollowSource };
  reaction_added: { type: string };
  comment_created: { has_mention: boolean };
  mention_inserted: { surface: MentionSurface };
  pet_adopted: { species_id: string };
  avatar_saved: Record<string, never>;
  failure_shown: { kind: FailureShownKind };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

export const publishingTypeProp = (
  type: PublishingType,
): Lowercase<PublishingType> => type.toLowerCase() as Lowercase<PublishingType>;

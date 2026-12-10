export type NotificationType =
  | "FOLLOW"
  | "REACTION"
  | "COMMENT"
  | "MENTION"
  | "LEVEL_UP"
  | "SYSTEM";
export type NotificationCategory = "SOCIAL" | "PROGRESS" | "SYSTEM";
export type NotificationFilter = "all" | "unread" | NotificationCategory;

interface NotificationActor {
  username: string;
  name: string;
  avatar_url: string | null;
}

export interface NotificationResponse {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  entity_id: string | null;
  payload: Record<string, unknown> | null;
  read: boolean;
  created_at: string;
  actor: NotificationActor | null;
}

export interface NotificationPreferences {
  social_alerts: boolean;
  streak_reminders: boolean;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface RewardSummary {
  xp: number;
  treats: number;
  pet_xp: number;
  chest_tier: string | null;
  leveled_up: boolean;
  new_level: number | null;
}

export interface RewardEvent {
  source_type:
    | "TASK_COMPLETE"
    | "HABIT_COMPLETE"
    | "STREAK_DAY"
    | "LEARNING_CREATE"
    | "FOCUS_SESSION"
    | "LEVEL_UP"
    | "STARTER_PACK"
    | "DAILY_CHEST"
    | "PET_INTERACT"
    | "ADMIN_GRANT";
  source_id: string;
  xp: number;
  treats: number;
  pet_xp: number;
  chest_tier: string | null;
  created_at: string;
}

export interface Wallet {
  treats: number;
}

export interface XpHistoryPoint {
  date: string;
  xp: number;
}

export type PublishingTypeApi = "PRIVATE" | "PUBLIC" | "FRIENDS";
export type TargetTypeApi = "DAILY" | "WEEKLY" | "MONTHLY";

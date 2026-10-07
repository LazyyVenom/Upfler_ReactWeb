import type { RewardSummary } from "@/core/api/types";

export type FocusKind = "TIMER" | "STOPWATCH";
export type FocusMode = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";

export interface FocusSessionCreate {
  kind: FocusKind;
  mode?: FocusMode;
  template_id?: string | null;
  planned_seconds?: number | null;
  duration_seconds: number;
  started_at: string;
  ended_at: string;
  completed?: boolean;
  log_to_habit?: boolean;
  client_session_id: string;
}

export interface FocusSessionResponse {
  id: string;
  kind: FocusKind;
  mode: FocusMode;
  template_id: string | null;
  planned_seconds: number | null;
  duration_seconds: number;
  started_at: string;
  ended_at: string;
  completed: boolean;
  habit_log_id: string | null;
  logged_value: number | null;
  client_session_id: string;
  rewards: RewardSummary | null;
}

export interface FocusStatsResponse {
  total_seconds: number;
  sessions_count: number;
  by_day: { date: string; seconds: number; sessions: number }[];
  by_habit: { template_id: string | null; seconds: number }[];
}

export interface FocusSettings {
  focus_minutes: number;
  short_break_minutes: number;
  long_break_minutes: number;
  long_break_interval: number;
  auto_log: boolean;
  default_template_id: string | null;
}

export interface SessionCelebration {
  habitName: string;
  formattedAmount: string;
  rewards: RewardSummary | null;
  timestamp: number;
}

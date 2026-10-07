import type { TargetTypeApi } from "@/core/api/types";

export type DayStatus = "COMPLETE" | "INCOMPLETE" | "SKIPPED";

export interface HabitStatsResponse {
  habit_id: string;
  start_date: string;
  end_date: string;
  data: Record<string, number>;
  days: Record<string, { value: number; status: DayStatus }>;
  total_count: number;
  streak: number;
  longest_streak: number;
  completion_rate: number;
  target_value: number;
  target_type: TargetTypeApi;
  unit_abbreviation: string | null;
}

export interface OverviewDay {
  date: string;
  value: number;
  status: DayStatus;
}

export interface OverviewHabit {
  template_id: string;
  name: string;
  unit_abbreviation: string | null;
  target_value: number;
  target_type: TargetTypeApi;
  streak: number;
  longest_streak: number;
  days: OverviewDay[];
}

export interface HabitOverviewResponse {
  start_date: string;
  end_date: string;
  habits: OverviewHabit[];
  daily_summary: {
    date: string;
    completed_count: number;
    total_habits: number;
    percentage: number;
  }[];
  today: { completed: number; total: number; rate: number };
}

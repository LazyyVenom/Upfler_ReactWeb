export interface HabitStatsResponse {
  habit_id: string;
  start_date: string;
  end_date: string;
  /** Keys are "YYYY-MM-DD", values are the logged numeric value that day */
  data: Record<string, number>;
  total_count: number;
  streak: number;
}

import api, { endpoints } from "@/core/api/client";
import type {
  HabitOverviewResponse,
  HabitStatsResponse,
} from "@/features/analytics/types/analytics";

export async function fetchHabitStats(
  habitId: string,
  year?: number,
  month?: number,
): Promise<HabitStatsResponse> {
  const params: Record<string, number> = {};
  if (year !== undefined) params.year = year;
  if (month !== undefined) params.month = month;

  const res = await api.get<HabitStatsResponse>(
    `${endpoints.habits_stats_me}/${habitId}/stats`,
    { params },
  );
  return res.data;
}

export async function fetchHabitsOverview(
  days: number,
): Promise<HabitOverviewResponse> {
  const res = await api.get<HabitOverviewResponse>(endpoints.habits_overview, {
    params: { days },
  });
  return res.data;
}

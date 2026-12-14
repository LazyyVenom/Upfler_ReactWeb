import api, { endpoints } from "@/core/api/client";
import type {
  HabitOverviewResponse,
  HabitStatsResponse,
} from "@/features/analytics/types/analytics";
import { apiPath } from "@/core/api/path";

export async function fetchHabitStats(
  habitId: string,
  year?: number,
  month?: number,
): Promise<HabitStatsResponse> {
  const params: Record<string, number> = {};
  if (year !== undefined) params.year = year;
  if (month !== undefined) params.month = month;

  const res = await api.get<HabitStatsResponse>(
    apiPath(endpoints.habits_me, habitId, "stats"),
    { params },
  );
  return res.data;
}

export async function fetchUserHabitStats(
  username: string,
  habitId: string,
): Promise<HabitStatsResponse> {
  const res = await api.get<HabitStatsResponse>(
    apiPath(endpoints.habits, "users", username, habitId, "stats", "processed"),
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

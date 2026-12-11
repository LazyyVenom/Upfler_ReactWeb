import api, { endpoints } from "@/core/api/client";
import type {
  LeaderboardCategory,
  LeaderboardPeriod,
  LeaderboardResponse,
  LeaderboardScope,
} from "../types/leaderboard";

interface LeaderboardQuery {
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  scope: LeaderboardScope;
  page: number;
  size: number;
}

export async function fetchLeaderboardApi(
  params: LeaderboardQuery,
): Promise<LeaderboardResponse> {
  const res = await api.get<LeaderboardResponse>(endpoints.leaderboards, { params });
  return res.data;
}

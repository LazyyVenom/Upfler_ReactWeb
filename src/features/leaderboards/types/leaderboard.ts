export type LeaderboardCategory = "XP" | "STREAKS" | "TASKS" | "LEARNINGS";
export type LeaderboardPeriod = "WEEK" | "MONTH" | "ALL";
export type LeaderboardScope = "GLOBAL" | "FOLLOWING";

export interface LeaderboardRow {
  rank: number;
  username: string;
  name: string;
  avatar_url: string | null;
  level: number;
  score: number;
}

export interface LeaderboardMe {
  rank: number;
  score: number;
}

export interface LeaderboardResponse {
  items: LeaderboardRow[];
  total: number;
  me: LeaderboardMe | null;
}

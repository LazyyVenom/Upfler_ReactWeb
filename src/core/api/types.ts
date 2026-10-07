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

export type TargetTypeApi = "DAILY" | "WEEKLY" | "MONTHLY";

export type XpData = {
  xp: number;
  level: number;
  required_xp: number;
  level_name: string;
  tier: string;
  current_level_xp: number;
  next_level_xp: number | null;
  xp_into_level: number;
  xp_for_next_level: number | null;
  is_max_level: boolean;
};

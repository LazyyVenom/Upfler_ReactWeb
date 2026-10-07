import api, { endpoints } from "@/core/api/client";

export interface RewardEvent {
  source_type: string;
  source_id: string;
  xp: number;
  treats: number;
  pet_xp: number;
  chest_tier: string | null;
  created_at: string;
}

export interface XpHistoryPoint {
  date: string;
  xp: number;
}

export async function getRewardHistory(limit = 20): Promise<RewardEvent[]> {
  const res = await api.get<RewardEvent[]>(endpoints.rewards_me, {
    params: { limit },
  });
  return res.data;
}

export async function getXpHistory(days = 30): Promise<XpHistoryPoint[]> {
  const res = await api.get<XpHistoryPoint[]>(endpoints.xp_history, {
    params: { days },
  });
  return res.data;
}

export async function getWallet(): Promise<{ treats: number }> {
  const res = await api.get<{ treats: number }>(endpoints.wallet_me);
  return res.data;
}

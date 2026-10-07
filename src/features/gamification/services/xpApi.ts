import api, { endpoints } from "@/core/api/client";
import type { RewardEvent, Wallet, XpHistoryPoint } from "@/core/api/types";

export async function fetchXpHistory(days = 30): Promise<XpHistoryPoint[]> {
  const res = await api.get<XpHistoryPoint[]>(endpoints.xp_history, {
    params: { days },
  });
  return res.data;
}

export async function fetchWallet(): Promise<Wallet> {
  const res = await api.get<Wallet>(endpoints.wallet_me);
  return res.data;
}

export async function fetchRewardEvents(limit = 20): Promise<RewardEvent[]> {
  const res = await api.get<RewardEvent[]>(endpoints.rewards_me, {
    params: { limit },
  });
  return res.data;
}

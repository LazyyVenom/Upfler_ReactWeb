import api, { endpoints } from "@/core/api/client";

interface XpHistoryPoint {
  date: string;
  xp: number;
}

export async function getXpHistory(days = 30): Promise<XpHistoryPoint[]> {
  const res = await api.get<XpHistoryPoint[]>(endpoints.xp_history, {
    params: { days },
  });
  return res.data;
}

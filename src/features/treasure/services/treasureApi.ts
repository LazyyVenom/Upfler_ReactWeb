import api, { endpoints } from "@/core/api/client";
import type {
  CatalogResponse,
  ChestOpeningResponse,
  ChestTierApi,
  DailyClaimResponse,
  TreasureMeResponse,
} from "../types/treasure";

export async function getTreasureMe(): Promise<TreasureMeResponse> {
  const res = await api.get<TreasureMeResponse>(endpoints.treasure_me);
  return res.data;
}

export async function postOpenChest(
  tier: ChestTierApi,
): Promise<ChestOpeningResponse> {
  const res = await api.post<ChestOpeningResponse>(
    `${endpoints.treasure_chests}/${tier}/open`,
  );
  return res.data;
}

export async function postDailyClaim(): Promise<DailyClaimResponse> {
  const res = await api.post<DailyClaimResponse>(endpoints.treasure_daily_claim);
  return res.data;
}

export async function getTreasureCatalog(): Promise<CatalogResponse> {
  const res = await api.get<CatalogResponse>(endpoints.treasure_catalog);
  return res.data;
}

export async function getTreasureHistory(
  limit = 20,
): Promise<ChestOpeningResponse[]> {
  const res = await api.get<ChestOpeningResponse[]>(endpoints.treasure_history, {
    params: { limit },
  });
  return res.data;
}

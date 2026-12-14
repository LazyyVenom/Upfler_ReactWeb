import api, { endpoints } from "@/core/api/client";
import type {
  EntryResponse,
  TrackerCreate,
  TrackerResponse,
  TrackerUpdate,
  UnitCreate,
  UnitResponse,
} from "@/features/analytics/types/trackers";
import { apiPath } from "@/core/api/path";

const base = endpoints.progress_trackers;

export async function getTrackers(): Promise<TrackerResponse[]> {
  const res = await api.get<TrackerResponse[]>(base);
  return res.data;
}

export async function postTracker(body: TrackerCreate): Promise<TrackerResponse> {
  const res = await api.post<TrackerResponse>(base, body);
  return res.data;
}

export async function patchTracker(
  id: string,
  body: TrackerUpdate,
): Promise<TrackerResponse> {
  const res = await api.patch<TrackerResponse>(apiPath(base, id), body);
  return res.data;
}

export async function removeTracker(id: string): Promise<void> {
  await api.delete(apiPath(base, id));
}

export async function postEntry(
  id: string,
  amount: number,
  note?: string,
): Promise<TrackerResponse> {
  const res = await api.post<TrackerResponse>(apiPath(base, id, "entries"), {
    amount,
    note: note || null,
  });
  return res.data;
}

export async function putValue(
  id: string,
  value: number,
  note?: string,
): Promise<TrackerResponse> {
  const res = await api.put<TrackerResponse>(apiPath(base, id, "value"), {
    value,
    note: note || null,
  });
  return res.data;
}

export async function getEntries(
  id: string,
  limit = 50,
): Promise<EntryResponse[]> {
  const res = await api.get<EntryResponse[]>(apiPath(base, id, "entries"), {
    params: { limit },
  });
  return res.data;
}

export async function removeEntry(id: string, entryId: string): Promise<void> {
  await api.delete(apiPath(base, id, "entries", entryId));
}

export async function getUnits(): Promise<UnitResponse[]> {
  const res = await api.get<UnitResponse[]>(endpoints.tracker_units);
  return res.data;
}

export async function postUnit(body: UnitCreate): Promise<UnitResponse> {
  const res = await api.post<UnitResponse>(endpoints.tracker_units, body);
  return res.data;
}

export async function removeUnit(id: string): Promise<void> {
  await api.delete(apiPath(endpoints.tracker_units, id));
}

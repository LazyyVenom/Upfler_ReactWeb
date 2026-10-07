import api, { endpoints } from "@/core/api/client";
import type {
  FocusSessionCreate,
  FocusSessionResponse,
  FocusSettings,
  FocusStatsResponse,
} from "../types/focus";

export async function postFocusSession(
  payload: FocusSessionCreate,
): Promise<FocusSessionResponse> {
  const res = await api.post<FocusSessionResponse>(
    endpoints.focus_sessions,
    payload,
  );
  return res.data;
}

export async function listFocusSessions(params: {
  from_date?: string;
  to_date?: string;
  template_id?: string;
  limit?: number;
}): Promise<FocusSessionResponse[]> {
  const res = await api.get<FocusSessionResponse[]>(endpoints.focus_sessions, {
    params,
  });
  return res.data;
}

export async function deleteFocusSession(
  id: string,
  revertLog = true,
): Promise<void> {
  await api.delete(`${endpoints.focus_sessions}/${id}`, {
    params: { revert_log: revertLog },
  });
}

export async function getFocusStats(params: {
  from_date?: string;
  to_date?: string;
}): Promise<FocusStatsResponse> {
  const res = await api.get<FocusStatsResponse>(endpoints.focus_stats, {
    params,
  });
  return res.data;
}

export async function getFocusSettings(): Promise<FocusSettings> {
  const res = await api.get<FocusSettings>(endpoints.focus_settings);
  return res.data;
}

export async function putFocusSettings(
  payload: FocusSettings,
): Promise<FocusSettings> {
  const res = await api.put<FocusSettings>(endpoints.focus_settings, payload);
  return res.data;
}

import { track } from "@/lib/analytics";
import api, { endpoints } from "@/core/api/client";
import type { RewardSummary } from "@/core/api/types";

type HabitLogStatus = "COMPLETE" | "INCOMPLETE" | "SKIPPED";
type LogMode = "SET" | "INCREMENT";

interface HabitLogPayload {
  template_id: string;
  value: number;
  date: string;
  log_note?: string | null;
  mode?: LogMode;
}

interface HabitLogResponse {
  id: string;
  template_id: string;
  value: number;
  date: string;
  log_note: string | null;
  status: HabitLogStatus;
  logged_at: string | null;
  rewards: RewardSummary | null;
}

export interface HabitLogListItem {
  id: string;
  template_id: string;
  date: string;
  value: number;
  status: HabitLogStatus;
  log_note: string | null;
  logged_at: string | null;
}

export async function postHabitLog(
  payload: HabitLogPayload,
): Promise<HabitLogResponse> {
  const res = await api.post<HabitLogResponse>(endpoints.habits_logs, payload);
  track("habit_logged", {
    template_id: payload.template_id,
    mode: payload.mode ?? "SET",
    status: res.data.status,
  });
  return res.data;
}

export async function listHabitLogs(params: {
  template_id?: string;
  from_date?: string;
  to_date?: string;
}): Promise<HabitLogListItem[]> {
  const res = await api.get<HabitLogListItem[]>(endpoints.habits_logs, {
    params,
  });
  return res.data;
}

export async function deleteHabitLog(logId: string): Promise<void> {
  await api.delete(`${endpoints.habits_logs}/${logId}`);
}

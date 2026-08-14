import api, { endpoints } from "@/core/api/client";

export interface HabitLogPayload {
  template_id: string;
  value: number;
  date: string; // YYYY-MM-DD
  log_note: string;
}

export async function postHabitLog(payload: HabitLogPayload): Promise<void> {
  await api.post(endpoints.habits_logs, payload);
}

import api, { endpoints } from "@/core/api/client";

export interface HabitTemplateDetails {
  id: string;
  category_name: string;
  name: string;
  icon_url: string | null;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string;
}

export interface TakeHabitPayload {
  template_id: string;
  publishing_type: string;
  target_value: string;
  target_type: string;
}

export async function fetchHabitTemplate(
  templateId: string,
): Promise<HabitTemplateDetails> {
  const res = await api.get<HabitTemplateDetails>(
    `${endpoints.habits_templates}/${templateId}`,
  );
  return res.data;
}

export async function takeHabitTemplate(
  payload: TakeHabitPayload,
): Promise<void> {
  await api.post(endpoints.habits, payload);
}

export async function removeUserHabit(templateId: string): Promise<void> {
  await api.delete(`${endpoints.habits}/${templateId}`);
}

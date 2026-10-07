import api, { endpoints } from "@/core/api/client";
import type { Page, TargetTypeApi } from "@/core/api/types";
import type { PublishingType } from "@/shared/types/publishing_types";

export interface HabitTemplateDetails {
  id: string;
  category_name: string;
  name: string;
  icon_url: string | null;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string | null;
}

export interface TakeHabitPayload {
  template_id: string;
  publishing_type: PublishingType;
  target_value: number;
  target_type: TargetTypeApi;
}

export async function fetchHabitTemplate(
  templateId: string,
): Promise<HabitTemplateDetails> {
  const res = await api.get<HabitTemplateDetails>(
    `${endpoints.habits_templates}/${templateId}`,
  );
  return res.data;
}

export async function fetchCategoryTemplates(
  categoryId: string,
  size: number,
): Promise<HabitTemplateDetails[]> {
  const res = await api.get<Page<HabitTemplateDetails>>(endpoints.habits_templates, {
    params: { category_id: categoryId, size },
  });
  return res.data.items;
}

export async function takeHabitTemplate(
  payload: TakeHabitPayload,
): Promise<void> {
  await api.post(endpoints.habits, payload);
}

export interface HabitUnit {
  id: string;
  name: string;
  abbreviation: string | null;
  min_value: number;
  max_value: number;
  step_size: number | null;
}

export async function fetchHabitUnits(): Promise<HabitUnit[]> {
  const res = await api.get<HabitUnit[]>(endpoints.habits_units);
  return res.data;
}

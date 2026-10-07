import type { TargetTypeApi } from "@/core/api/types";
import type { PublishingType } from "@/shared/types/publishing_types";

export type UserHabitProgress = {
  template_id: string;
  name: string;
  value: number;
  streak: number;
  target_value: number;
  unit_name: string | null;
  unit_abbreviation: string | null;
  min_value: number;
  target_type: TargetTypeApi;
  publishing_type: PublishingType | null;
};

export type TemplateData = {
  id: string;
  category_name: string;
  name: string;
  icon_url: string | null;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string | null;
};

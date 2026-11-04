import type { PublishingType } from "@/shared/types/publishing_types";

type UnitPosition = "prefix" | "suffix";

export interface TrackerCreate {
  title: string;
  target_value: number;
  unit_label?: string | null;
  unit_position?: UnitPosition;
  step?: number;
  color_theme?: string | null;
  publishing_type?: PublishingType;
}

export type TrackerUpdate = Partial<TrackerCreate>;

export interface TrackerResponse {
  id: string;
  title: string;
  current_value: number;
  target_value: number;
  unit_label: string | null;
  unit_position: UnitPosition;
  step: number;
  color_theme: string | null;
  publishing_type: PublishingType;
  created_at: string;
}

export interface EntryResponse {
  id: string;
  amount: number;
  note: string | null;
  created_at: string;
}

export interface UnitCreate {
  label: string;
  value: string;
  position?: UnitPosition;
  category?: string;
}

export interface UnitResponse {
  id: string;
  label: string;
  value: string;
  position: UnitPosition;
  category: string;
  is_system: boolean;
}

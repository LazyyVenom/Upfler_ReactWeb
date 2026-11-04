import api, { endpoints } from "@/core/api/client";
import type { RewardSummary } from "@/core/api/types";
import type { PublishingType } from "@/shared/types/publishing_types";

export interface LearningItem {
  id: string;
  user_id: string;
  title: string;
  takeaway: string;
  category?: string | null;
  publishing_type: PublishingType;
  created_at: string;
  updated_at: string;
  rewards?: RewardSummary | null;
}

export interface CreateLearningData {
  title: string;
  takeaway: string;
  category?: string;
  publishing_type?: PublishingType;
}

export async function fetchLearningsApi(): Promise<LearningItem[]> {
  const res = await api.get(endpoints.learnings);
  return res.data?.items || [];
}

export async function createLearningApi(data: CreateLearningData): Promise<LearningItem> {
  const res = await api.post(endpoints.learnings, data);
  return res.data;
}

export async function deleteLearningApi(id: string): Promise<void> {
  await api.delete(`${endpoints.learnings}/${id}`);
}

export async function updateLearningApi(
  id: string,
  data: Partial<CreateLearningData>,
): Promise<LearningItem> {
  const res = await api.patch(`${endpoints.learnings}/${id}`, data);
  return res.data;
}

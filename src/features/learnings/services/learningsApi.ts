import api, { endpoints } from "@/core/api/client";
import type { RewardSummary } from "@/core/api/types";
import type { PublishingType } from "@/shared/types/publishing_types";
import { apiPath } from "@/core/api/path";

export interface LearningItem {
  id: string;
  user_id: string;
  title: string;
  takeaway?: string | null;
  category?: string | null;
  publishing_type: PublishingType;
  created_at: string;
  updated_at: string;
  rewards?: RewardSummary | null;
}

export interface LearningAuthor {
  username: string;
  name: string;
  avatar_url?: string | null;
  level: number;
  tier_name: string;
}

export interface LearningDetail {
  id: string;
  title: string;
  takeaway?: string | null;
  category?: string | null;
  publishing_type: PublishingType;
  created_at: string;
  updated_at: string;
  author: LearningAuthor;
  is_owner: boolean;
}

export interface CreateLearningData {
  title: string;
  takeaway?: string | null;
  category?: string | null;
  publishing_type?: PublishingType;
}

export async function fetchLearningsApi(): Promise<LearningItem[]> {
  const res = await api.get<{ items?: LearningItem[] } | undefined>(endpoints.learnings);
  return res.data?.items || [];
}

export async function fetchLearningCategoriesApi(): Promise<string[]> {
  const res = await api.get<{ items?: string[] } | undefined>(
    apiPath(endpoints.learnings, "me", "categories"),
  );
  return res.data?.items || [];
}

export async function getLearning(id: string): Promise<LearningDetail> {
  const res = await api.get<LearningDetail>(
    apiPath(endpoints.learnings, id),
  );
  return res.data;
}

export async function createLearningApi(data: CreateLearningData): Promise<LearningItem> {
  const res = await api.post<LearningItem>(endpoints.learnings, data);
  return res.data;
}

export async function deleteLearningApi(id: string): Promise<void> {
  await api.delete(apiPath(endpoints.learnings, id));
}

export async function updateLearningApi(
  id: string,
  data: Partial<CreateLearningData>,
): Promise<LearningItem> {
  const res = await api.patch<LearningItem>(apiPath(endpoints.learnings, id), data);
  return res.data;
}

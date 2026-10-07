import api, { endpoints } from "@/core/api/client";
import type { Page } from "@/core/api/types";

export interface CategoryResponse {
  id: string;
  name: string;
  icon_url: string;
  description: string | null;
}

export async function fetchCategories(): Promise<CategoryResponse[]> {
  const res = await api.get<Page<CategoryResponse>>(endpoints.categories, {
    params: { size: 100 },
  });
  return res.data.items;
}

export async function fetchMyInterests(): Promise<CategoryResponse[]> {
  const res = await api.get<Page<CategoryResponse>>(
    endpoints.user_interests_me,
    { params: { size: 100 } },
  );
  return res.data.items;
}

export async function addInterest(categoryId: string): Promise<void> {
  await api.post(`${endpoints.user_interests}/${categoryId}`);
}

export async function removeInterest(categoryId: string): Promise<void> {
  await api.delete(`${endpoints.user_interests}/${categoryId}`);
}

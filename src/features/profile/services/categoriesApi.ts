import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { CATEGORIES_SIZE } from "@/core/api/pageSizes";
import type { Page } from "@/core/api/types";
import { apiPath } from "@/core/api/path";

export interface CategoryResponse {
  id: string;
  name: string;
  icon_url: string;
  description: string | null;
}

let categories: Promise<CategoryResponse[]> | null = null;

export function fetchCategories(): Promise<CategoryResponse[]> {
  if (!categories) {
    const request = getWithPrefetch<Page<CategoryResponse>>(endpoints.categories, {
      params: { size: CATEGORIES_SIZE },
    }).then((res) => res.data.items);
    categories = request;
    request.catch(() => {
      if (categories === request) categories = null;
    });
  }
  return categories;
}

export async function fetchMyInterests(): Promise<CategoryResponse[]> {
  const res = await api.get<Page<CategoryResponse>>(
    endpoints.user_interests_me,
    { params: { size: 100 } },
  );
  return res.data.items;
}

export async function addInterest(categoryId: string): Promise<void> {
  await api.post(apiPath(endpoints.user_interests, categoryId));
}

export async function removeInterest(categoryId: string): Promise<void> {
  await api.delete(apiPath(endpoints.user_interests, categoryId));
}

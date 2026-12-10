import type { Page } from "@/core/api/types";
import { getWithPrefetch } from "@/core/api/prefetch";
import { ALL_PAGES_SIZE } from "@/core/api/pageSizes";

const MAX_PAGES = 50;

export async function fetchAllPages<T>(
  url: string,
  params: Record<string, string | number | boolean | undefined> = {},
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await getWithPrefetch<Page<T>>(url, {
      params: { ...params, page, size: ALL_PAGES_SIZE },
    });
    items.push(...res.data.items);
    if (page >= res.data.pages) break;
  }
  return items;
}

import api from "@/core/api/client";
import type { Page } from "@/core/api/types";

const PAGE_SIZE = 100;
const MAX_PAGES = 50;

export async function fetchAllPages<T>(
  url: string,
  params: Record<string, string | number | boolean | undefined> = {},
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await api.get<Page<T>>(url, {
      params: { ...params, page, size: PAGE_SIZE },
    });
    items.push(...res.data.items);
    if (page >= res.data.pages) break;
  }
  return items;
}

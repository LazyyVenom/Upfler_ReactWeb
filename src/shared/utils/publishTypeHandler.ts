import { PublishingType } from "@/shared/types/publishing_types";

/**
 * Flattens a Record<string, T[]> (keyed by publishing type) into a flat T[],
 * stamping each item with its `publishing_type`.
 *
 * @param record  - e.g. userInfo.user_progress / goals / tasks
 * @param filter  - optional: only include items of a specific PublishingType
 */
export function flattenPublished<T extends object>(
  record: Record<string, T[]>,
  filter?: PublishingType,
): (T & { publishing_type: PublishingType })[] {
  const keys = filter ? [filter] : (Object.keys(record) as PublishingType[]);

  return keys.flatMap((key) =>
    (record[key] ?? []).map((item) => ({ ...item, publishing_type: key })),
  );
}

import { PublishingType } from "@/shared/types/publishing_types";

export function flattenPublished<T extends object>(
  record: Record<string, T[]>,
  filter?: PublishingType,
): (T & { publishing_type: PublishingType })[] {
  const keys = filter ? [filter] : (Object.keys(record) as PublishingType[]);

  return keys.flatMap((key) =>
    (record[key] ?? []).map((item) => ({ ...item, publishing_type: key })),
  );
}

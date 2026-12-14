import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import type { Page } from "@/core/api/types";
import type {
  NotificationCategory,
  NotificationPreferences,
  NotificationResponse,
} from "../types/notification";
import { apiPath } from "@/core/api/path";

interface NotificationQuery {
  category?: NotificationCategory;
  unread_only?: boolean;
  page: number;
  size: number;
}

export async function fetchNotificationsApi(
  params: NotificationQuery,
): Promise<Page<NotificationResponse>> {
  const res = await api.get<Page<NotificationResponse>>(endpoints.notifications, { params });
  return res.data;
}

export async function fetchUnreadCountApi(): Promise<number> {
  const res = await getWithPrefetch<{ count: number }>(endpoints.notifications_unread_count);
  return res.data.count;
}

export async function markAllReadApi(): Promise<void> {
  await api.post(endpoints.notifications_read_all);
}

export async function setReadApi(id: string, read: boolean): Promise<void> {
  await api.patch(apiPath(endpoints.notifications, id), { read });
}

export async function deleteNotificationApi(id: string): Promise<void> {
  await api.delete(apiPath(endpoints.notifications, id));
}

export async function fetchPreferencesApi(): Promise<NotificationPreferences> {
  const res = await api.get<NotificationPreferences>(endpoints.notification_preferences);
  return res.data;
}

export async function updatePreferencesApi(
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  const res = await api.patch<NotificationPreferences>(endpoints.notification_preferences, patch);
  return res.data;
}

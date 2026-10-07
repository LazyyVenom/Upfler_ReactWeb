import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import {
  deleteNotificationApi,
  fetchNotificationsApi,
  fetchPreferencesApi,
  fetchUnreadCountApi,
  markAllReadApi,
  setReadApi,
  updatePreferencesApi,
} from "../services/notificationsApi";
import type {
  NotificationFilter,
  NotificationPreferences,
  NotificationResponse,
} from "../types/notification";

const PAGE_SIZE = 20;

interface NotificationsState {
  notifications: NotificationResponse[];
  page: number;
  pages: number;
  unreadCount: number;
  filter: NotificationFilter;
  preferences: NotificationPreferences | null;
  loading: boolean;
  error: string | null;
  setFilter: (filter: NotificationFilter) => void;
  fetchPage: (reset?: boolean) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markRead: (id: string, read: boolean) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  fetchPreferences: () => Promise<void>;
  updatePreferences: (patch: Partial<NotificationPreferences>) => Promise<void>;
  clearNotifications: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  page: 0,
  pages: 0,
  unreadCount: 0,
  filter: "all",
  preferences: null,
  loading: false,
  error: null,

  clearNotifications: () =>
    set({
      notifications: [],
      page: 0,
      pages: 0,
      unreadCount: 0,
      filter: "all",
      preferences: null,
      loading: false,
      error: null,
    }),

  setFilter: (filter) => set({ filter }),

  fetchPage: async (reset = false) => {
    const { filter, page, pages } = get();
    const next = reset ? 1 : page + 1;
    if (!reset && page >= pages && page !== 0) return;
    set({ loading: true, error: null });
    try {
      const res = await fetchNotificationsApi({
        page: next,
        size: PAGE_SIZE,
        unread_only: filter === "unread" ? true : undefined,
        category: filter === "all" || filter === "unread" ? undefined : filter,
      });
      if (get().filter !== filter) return;
      set((s) => ({
        notifications: reset ? res.items : [...s.notifications, ...res.items],
        page: res.page,
        pages: res.pages,
        loading: false,
      }));
    } catch (err: unknown) {
      set({ loading: false, error: getApiError(err, "Failed to load notifications") });
    }
  },

  fetchUnreadCount: async () => {
    try {
      set({ unreadCount: await fetchUnreadCountApi() });
    } catch {
      return;
    }
  },

  markRead: async (id, read) => {
    const target = get().notifications.find((n) => n.id === id);
    if (!target || target.read === read) return;
    const delta = read ? -1 : 1;
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read } : n)),
      unreadCount: Math.max(0, s.unreadCount + delta),
    }));
    try {
      await setReadApi(id, read);
    } catch {
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read: !read } : n,
        ),
        unreadCount: Math.max(0, s.unreadCount - delta),
      }));
    }
  },

  markAllRead: async () => {
    const prev = get().notifications;
    const prevCount = get().unreadCount;
    set({ notifications: prev.map((n) => ({ ...n, read: true })), unreadCount: 0 });
    try {
      await markAllReadApi();
    } catch {
      set({ notifications: prev, unreadCount: prevCount });
    }
  },

  remove: async (id) => {
    const prev = get().notifications;
    const target = prev.find((n) => n.id === id);
    if (!target) return;
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
      unreadCount: target.read ? s.unreadCount : Math.max(0, s.unreadCount - 1),
    }));
    try {
      await deleteNotificationApi(id);
    } catch {
      set((s) => ({
        notifications: prev,
        unreadCount: target.read ? s.unreadCount : s.unreadCount + 1,
      }));
    }
  },

  fetchPreferences: async () => {
    try {
      set({ preferences: await fetchPreferencesApi() });
    } catch {
      return;
    }
  },

  updatePreferences: async (patch) => {
    const prev = get().preferences;
    if (!prev) return;
    set({ preferences: { ...prev, ...patch } });
    try {
      set({ preferences: await updatePreferencesApi(patch) });
    } catch {
      set({ preferences: prev });
    }
  },
}));

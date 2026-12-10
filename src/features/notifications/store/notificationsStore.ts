import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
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
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectNumber, persistStore } from "@/core/cache/dataCache";
import { createFreshness } from "@/core/api/freshness";

const PAGE_SIZE = 20;

function notifyError(text: string) {
  useToastStore.getState().push({ text });
}

type PreferenceKey = keyof NotificationPreferences;

interface NotificationsState {
  notifications: NotificationResponse[];
  hasMore: boolean;
  unreadCount: number;
  filter: NotificationFilter;
  preferences: NotificationPreferences | null;
  loading: boolean;
  error: string | null;
  setFilter: (filter: NotificationFilter) => void;
  fetchPage: (reset?: boolean) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  ensureUnreadCount: () => Promise<void>;
  markRead: (id: string, read: boolean) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  fetchPreferences: () => Promise<void>;
  updatePreferences: (patch: Partial<NotificationPreferences>) => Promise<void>;
  removeActor: (username: string) => void;
  clearNotifications: () => void;
}

let requestId = 0;
let countRequestId = 0;
let preferencesRequestId = 0;
let mutationSeq = 0;
let preferenceSeq = 0;
const unreadFreshness = createFreshness(30_000);
const preferenceKeySeq: Partial<Record<PreferenceKey, number>> = {};

function pickPreferences(
  source: NotificationPreferences,
  keys: PreferenceKey[],
  seq: number,
): Partial<NotificationPreferences> {
  const picked: Partial<NotificationPreferences> = {};
  keys.forEach((key) => {
    if (preferenceKeySeq[key] === seq) picked[key] = source[key];
  });
  return picked;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  hasMore: false,
  unreadCount: 0,
  filter: "all",
  preferences: null,
  loading: false,
  error: null,

  setFilter: (filter) => set({ filter, notifications: [], hasMore: false }),

  fetchPage: async (reset = false) => {
    const { filter, notifications, hasMore, loading } = get();
    if (!reset && (!hasMore || loading)) return;
    const id = ++requestId;
    const offset = reset
      ? 0
      : filter === "unread"
        ? notifications.filter((n) => !n.read).length
        : notifications.length;
    set({ loading: true, error: null });
    try {
      const res = await fetchNotificationsApi({
        page: Math.floor(offset / PAGE_SIZE) + 1,
        size: PAGE_SIZE,
        unread_only: filter === "unread" ? true : undefined,
        category: filter === "all" || filter === "unread" ? undefined : filter,
      });
      if (id !== requestId || get().filter !== filter) return;
      set((s) => {
        const base = reset ? [] : s.notifications;
        const seen = new Set(base.map((n) => n.id));
        return {
          notifications: [...base, ...res.items.filter((n) => !seen.has(n.id))],
          hasMore: res.page < res.pages,
          loading: false,
          error: null,
        };
      });
    } catch (err: unknown) {
      if (id !== requestId) return;
      set({ loading: false, error: getApiError(err, "Failed to load notifications") });
    }
  },

  ensureUnreadCount: () => unreadFreshness.ensure(() => get().fetchUnreadCount()),

  fetchUnreadCount: async () => {
    const id = ++countRequestId;
    const seq = mutationSeq;
    try {
      const count = await fetchUnreadCountApi();
      if (id !== countRequestId || seq !== mutationSeq) return;
      set({ unreadCount: count });
      unreadFreshness.markFresh();
    } catch {
      return;
    }
  },

  markRead: async (id, read) => {
    const target = get().notifications.find((n) => n.id === id);
    if (!target || target.read === read) return;
    mutationSeq++;
    const delta = read ? -1 : 1;
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read } : n)),
      unreadCount: Math.max(0, s.unreadCount + delta),
    }));
    try {
      await setReadApi(id, read);
    } catch {
      notifyError("Could not update notification");
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read: !read } : n,
        ),
        unreadCount: Math.max(0, s.unreadCount - delta),
      }));
    }
  },

  markAllRead: async () => {
    mutationSeq++;
    const unreadIds = new Set(
      get().notifications.filter((n) => !n.read).map((n) => n.id),
    );
    const prevCount = get().unreadCount;
    set((s) => ({
      notifications: s.notifications.map((n) => (n.read ? n : { ...n, read: true })),
      unreadCount: 0,
    }));
    try {
      await markAllReadApi();
    } catch {
      set((s) => ({
        notifications: s.notifications.map((n) =>
          unreadIds.has(n.id) ? { ...n, read: false } : n,
        ),
        unreadCount: s.unreadCount + prevCount,
      }));
    }
  },

  remove: async (id) => {
    const index = get().notifications.findIndex((n) => n.id === id);
    if (index === -1) return;
    const target = get().notifications[index];
    mutationSeq++;
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
      unreadCount: target.read ? s.unreadCount : Math.max(0, s.unreadCount - 1),
    }));
    try {
      await deleteNotificationApi(id);
    } catch {
      notifyError("Could not delete notification");
      set((s) => {
        if (s.notifications.some((n) => n.id === id)) return s;
        const notifications = [...s.notifications];
        notifications.splice(Math.min(index, notifications.length), 0, target);
        return {
          notifications,
          unreadCount: target.read ? s.unreadCount : s.unreadCount + 1,
        };
      });
    }
  },

  fetchPreferences: async () => {
    const id = ++preferencesRequestId;
    try {
      const preferences = await fetchPreferencesApi();
      if (id !== preferencesRequestId) return;
      set({ preferences });
    } catch {
      return;
    }
  },

  updatePreferences: async (patch) => {
    const prev = get().preferences;
    if (!prev) return;
    preferencesRequestId++;
    const seq = ++preferenceSeq;
    const keys = Object.keys(patch) as PreferenceKey[];
    keys.forEach((key) => {
      preferenceKeySeq[key] = seq;
    });
    set({ preferences: { ...prev, ...patch } });
    try {
      const res = await updatePreferencesApi(patch);
      set((s) =>
        s.preferences
          ? { preferences: { ...s.preferences, ...pickPreferences(res, keys, seq) } }
          : s,
      );
    } catch {
      set((s) =>
        s.preferences
          ? { preferences: { ...s.preferences, ...pickPreferences(prev, keys, seq) } }
          : s,
      );
    }
  },

  removeActor: (username) => {
    const target = username.toLowerCase();
    const hadNotifications = get().notifications.length > 0 || get().loading;
    requestId++;
    set((s) => ({
      notifications: s.notifications.filter(
        (n) => n.actor?.username.toLowerCase() !== target,
      ),
      loading: false,
    }));
    void get().fetchUnreadCount();
    if (hadNotifications) void get().fetchPage(true);
  },

  clearNotifications: () => {
    unreadFreshness.invalidate();
    requestId++;
    countRequestId++;
    preferencesRequestId++;
    mutationSeq++;
    set({
      notifications: [],
      hasMore: false,
      unreadCount: 0,
      filter: "all",
      preferences: null,
      loading: false,
      error: null,
    });
  },
}));

registerUserScopedReset(() => useNotificationsStore.getState().clearNotifications());

persistStore(useNotificationsStore, {
  name: "notifications-unread",
  deps: (s) => [s.unreadCount],
  pick: (s) => s.unreadCount,
  apply: (unreadCount: number) => ({ unreadCount: expectNumber(unreadCount) }),
});

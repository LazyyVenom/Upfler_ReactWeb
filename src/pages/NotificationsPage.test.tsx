import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  fetchNotificationsApi: vi.fn(),
  fetchUnreadCountApi: vi.fn(),
  markAllReadApi: vi.fn(),
  markReadApi: vi.fn(),
  deleteNotificationApi: vi.fn(),
  fetchPreferencesApi: vi.fn(),
  updatePreferencesApi: vi.fn(),
}));
vi.mock("@/features/notifications/services/notificationsApi", () => api);

import SocialAlertsSwitch from "@/features/notifications/components/SocialAlertsSwitch";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import NotificationsPage from "./NotificationsPage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

async function render(node: React.ReactNode) {
  await act(async () => {
    root.render(<MemoryRouter>{node}</MemoryRouter>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

const levelUp = {
  id: "n1",
  type: "LEVEL_UP",
  category: "PROGRESS",
  entity_id: null,
  payload: { level: 3 },
  read: false,
  created_at: "2026-12-20T10:00:00Z",
  actor: null,
};

beforeEach(() => {
  useNotificationsStore.getState().clearNotifications();
  api.fetchNotificationsApi.mockReset().mockResolvedValue({ items: [levelUp], page: 1, pages: 1, total: 1, size: 20 });
  api.markReadApi.mockReset().mockResolvedValue(undefined);
  api.fetchPreferencesApi.mockReset().mockResolvedValue({ social_alerts: true, streak_reminders: true });
  api.updatePreferencesApi.mockReset().mockResolvedValue({ social_alerts: false, streak_reminders: true });
});

function button(label: string): HTMLButtonElement {
  const match = [...container.querySelectorAll("button")].find(
    (b) => b.getAttribute("aria-label") === label || b.textContent?.trim() === label,
  );
  if (!match) throw new Error(`button ${label} not found`);
  return match;
}

async function click(el: HTMLElement) {
  await act(async () => {
    el.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("NotificationsPage", () => {
  it("offers only All and Unread", async () => {
    await render(<NotificationsPage />);
    const labels = [...container.querySelectorAll("button")].map((b) => b.textContent?.trim());
    expect(labels).toEqual(expect.arrayContaining(["All", "Unread"]));
    for (const label of ["Social", "Progress", "System"]) expect(labels).not.toContain(label);
    await click(button("Unread"));
    expect(api.fetchNotificationsApi).toHaveBeenLastCalledWith({ page: 1, size: 20, unread_only: true });
  });

  it("marks a row read when it is opened and keeps delete", async () => {
    useNotificationsStore.setState({ unreadCount: 1 });
    await render(<NotificationsPage />);
    expect(button("Delete notification")).toBeTruthy();
    expect(container.querySelector('[aria-label="Mark as read"]')).toBeNull();
    await click(button("You reached level 3"));
    expect(api.markReadApi).toHaveBeenCalledTimes(1);
    expect(api.markReadApi).toHaveBeenCalledWith("n1");
    expect(useNotificationsStore.getState().unreadCount).toBe(0);
  });

  it("restores the unread state when marking read fails", async () => {
    useNotificationsStore.setState({ unreadCount: 1 });
    api.markReadApi.mockRejectedValue(new Error("offline"));
    await render(<NotificationsPage />);
    await click(button("You reached level 3"));
    expect(useNotificationsStore.getState().unreadCount).toBe(1);
    expect(useNotificationsStore.getState().notifications[0].read).toBe(false);
  });

  it("no longer holds the Social alerts switch", async () => {
    await render(<NotificationsPage />);
    expect(container.querySelector('[role="switch"]')).toBeNull();
    expect(api.fetchPreferencesApi).not.toHaveBeenCalled();
  });
});

describe("SocialAlertsSwitch", () => {
  it("loads and saves the preference", async () => {
    await render(<SocialAlertsSwitch />);
    expect(button("Social alerts").getAttribute("aria-checked")).toBe("true");
    await click(button("Social alerts"));
    expect(api.updatePreferencesApi).toHaveBeenCalledTimes(1);
    expect(api.updatePreferencesApi).toHaveBeenCalledWith({ social_alerts: false });
    expect(button("Social alerts").getAttribute("aria-checked")).toBe("false");
  });
});

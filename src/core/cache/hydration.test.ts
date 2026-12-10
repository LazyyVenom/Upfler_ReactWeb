import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({
  track: vi.fn(),
  resetAnalytics: vi.fn(),
  reportError: vi.fn(),
  identifyUser: vi.fn(),
}));

const UID = "user-a";
const token = `h.${btoa(JSON.stringify({ sub: UID }))}.s`;

function seed(name: string, data: unknown) {
  localStorage.setItem(
    `upfler-data:1:${UID}:${name}`,
    JSON.stringify({ v: 1, b: "test", uid: UID, at: Date.now(), data }),
  );
}

const habit = { template_id: "t1", name: "Cached Habit" };
const user = { username: "cached", first_name: "Cached", email: "c@example.com" };
const xp = { xp: 10, level: 2, level_name: "Sprout" };
const pet = { id: "p1", speciesId: "fox", nickname: "Fox", isPrimary: true, level: 1 };

let stores: {
  habits: typeof import("@/features/habits/store/userHabitProgressStore").useUserHabitDataStore;
  user: typeof import("@/features/profile/store/userDataStore").useUserDataStore;
  tasks: typeof import("@/features/tasks/store/tasksStore").useTasksStore;
  goals: typeof import("@/features/goals/store/goalsStore").useGoalsStore;
  xp: typeof import("@/features/gamification/store/userXpStore").useXpDataStore;
  pets: typeof import("@/features/pets/store/petStore").usePetStore;
  feed: typeof import("@/features/social/store/socialFeedStore").useSocialFeedStore;
  notifications: typeof import("@/features/notifications/store/notificationsStore").useNotificationsStore;
};
let cache: typeof import("@/core/cache/dataCache");

beforeAll(async () => {
  localStorage.clear();
  localStorage.setItem("access_token", token);
  seed("habits-me", [habit]);
  seed("users-me", user);
  seed("tasks-me", { tasks: [{ id: "k1", title: "Cached Task" }], completedTotal: 1, openTotal: 2 });
  seed("goals-me", [{ id: "g1", title: "Cached Goal" }]);
  seed("xp-me", xp);
  seed("pets-me", { userPets: [pet], treatsCount: 3, quote: null });
  seed("pets-species", [{ id: "fox", name: "Fox" }]);
  seed("feed-all", { posts: [{ id: "post1" }], total: 1 });
  seed("notifications-unread", 4);
  stores = {
    habits: (await import("@/features/habits/store/userHabitProgressStore")).useUserHabitDataStore,
    user: (await import("@/features/profile/store/userDataStore")).useUserDataStore,
    tasks: (await import("@/features/tasks/store/tasksStore")).useTasksStore,
    goals: (await import("@/features/goals/store/goalsStore")).useGoalsStore,
    xp: (await import("@/features/gamification/store/userXpStore")).useXpDataStore,
    pets: (await import("@/features/pets/store/petStore")).usePetStore,
    feed: (await import("@/features/social/store/socialFeedStore")).useSocialFeedStore,
    notifications: (await import("@/features/notifications/store/notificationsStore")).useNotificationsStore,
  };
  cache = await import("@/core/cache/dataCache");
  cache.hydratePersistedStores();
});

describe("hydrated stores", () => {
  it("show cached data immediately", () => {
    expect(stores.habits.getState().user_habits).toEqual([habit]);
    expect(stores.user.getState().username).toBe("cached");
    expect(stores.tasks.getState().tasks).toHaveLength(1);
    expect(stores.goals.getState().goals).toHaveLength(1);
    expect(stores.xp.getState().level_name).toBe("Sprout");
    expect(stores.pets.getState().userPets).toEqual([pet]);
    expect(stores.pets.getState().species).toHaveLength(1);
    expect(stores.feed.getState().posts).toHaveLength(1);
    expect(stores.notifications.getState().unreadCount).toBe(4);
  });

  it("never mark themselves as loaded from the network", () => {
    expect(stores.habits.getState().loaded).toBe(false);
    expect(stores.pets.getState().visitedToday).toBe(false);
    for (const store of Object.values(stores)) {
      const state = store.getState() as unknown as Record<string, unknown>;
      if ("loaded" in state) expect(state.loaded).toBe(false);
      if ("loading" in state) expect(state.loading).toBe(false);
    }
  });

  it("still fetch when asked to ensure freshness", async () => {
    const fetchUserHabit = vi.fn(() => Promise.resolve());
    stores.habits.setState({ fetchUserHabit });
    await stores.habits.getState().ensureUserHabit();
    expect(fetchUserHabit).toHaveBeenCalledTimes(1);
  });
});

describe("defensive hydration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("access_token", token);
  });

  it("wipes everything and keeps the empty state when a cached shape is wrong", async () => {
    const { create } = await import("zustand");
    seed("bad-list", { not: "a list" });
    seed("other", [1]);
    const store = create(() => ({ items: [] as number[] }));
    cache.persistStore(store, {
      name: "bad-list",
      deps: (s) => [s.items],
      pick: (s) => s.items,
      apply: (items: number[]) => ({ items: cache.expectArray(items) }),
    });
    expect(store.getState().items).toEqual([]);
    expect(Object.keys(localStorage).filter((k) => k.startsWith("upfler-data:"))).toEqual([]);
  });
});

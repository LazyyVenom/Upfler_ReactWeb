import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { create } from "zustand";

const track = vi.fn();

vi.mock("@/lib/analytics", () => ({
  track: (...args: unknown[]) => track(...args),
  resetAnalytics: vi.fn(),
}));

import {
  DATA_MAX_AGE_MS,
  DATA_SCHEMA_VERSION,
  MAX_ENTRY_CHARS,
  discardAfterMutation,
  hydratePersistedStores,
  persistStore,
  pruneDataCache,
  readCached,
  wipeDataCache,
  writeCached,
} from "@/core/cache/dataCache";
import { resetUserScopedState } from "@/core/session/userScope";

const token = (sub: string) => `h.${btoa(JSON.stringify({ sub }))}.s`;
const signIn = (sub: string) => localStorage.setItem("access_token", token(sub));
const dataKeys = () => Object.keys(localStorage).filter((key) => key.startsWith("upfler-data:"));
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  localStorage.clear();
  track.mockReset();
  signIn("user-a");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("readCached / writeCached", () => {
  it("round-trips data for the signed-in user", () => {
    expect(writeCached("habits", [{ id: 1 }])).toBe(true);
    expect(readCached("habits")).toEqual([{ id: 1 }]);
  });

  it("returns nothing without a session and never writes one", () => {
    localStorage.removeItem("access_token");
    expect(writeCached("habits", [1])).toBe(false);
    expect(readCached("habits")).toBeNull();
    expect(dataKeys()).toEqual([]);
  });

  it("isolates users", () => {
    writeCached("habits", ["a's habit"]);
    signIn("user-b");
    expect(readCached("habits")).toBeNull();
    writeCached("habits", ["b's habit"]);
    signIn("user-a");
    expect(readCached("habits")).toEqual(["a's habit"]);
  });

  it("refuses to write data captured for a different user", () => {
    expect(writeCached("habits", ["a"], "user-b")).toBe(false);
    expect(dataKeys()).toEqual([]);
  });

  it("expires entries older than the max age", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    writeCached("feed", [1]);
    vi.setSystemTime(Date.now() + DATA_MAX_AGE_MS - 1000);
    expect(readCached("feed")).toEqual([1]);
    vi.setSystemTime(Date.now() + 2000);
    expect(readCached("feed")).toBeNull();
    expect(dataKeys()).toEqual([]);
  });

  it("skips and drops entries that are too big", () => {
    writeCached("feed", "small");
    expect(writeCached("feed", "x".repeat(MAX_ENTRY_CHARS))).toBe(false);
    expect(readCached("feed")).toBeNull();
  });

  it("drops entries with a corrupt envelope", () => {
    writeCached("feed", [1]);
    localStorage.setItem(dataKeys()[0], "{not json");
    expect(readCached("feed")).toBeNull();
    expect(dataKeys()).toEqual([]);
  });
});

describe("pruneDataCache", () => {
  it("removes entries from an older schema version", () => {
    localStorage.setItem(
      `upfler-data:${DATA_SCHEMA_VERSION - 1}:user-a:habits`,
      JSON.stringify({ v: DATA_SCHEMA_VERSION - 1, uid: "user-a", at: Date.now(), data: [] }),
    );
    writeCached("tasks", []);
    expect(pruneDataCache()).toEqual(["schema"]);
    expect(dataKeys()).toHaveLength(1);
    expect(track).toHaveBeenCalledWith("cache_cleared", { reason: "schema" });
  });

  it("removes another user's entries", () => {
    writeCached("habits", [1]);
    signIn("user-b");
    expect(pruneDataCache()).toEqual(["user_switch"]);
    expect(dataKeys()).toEqual([]);
  });

  it("removes everything when signed out", () => {
    writeCached("habits", [1]);
    localStorage.removeItem("access_token");
    expect(pruneDataCache()).toEqual(["logout"]);
    expect(dataKeys()).toEqual([]);
  });

  it("removes expired entries and keeps fresh ones", () => {
    writeCached("habits", [1]);
    writeCached("tasks", [2]);
    const [first] = dataKeys();
    const envelope = JSON.parse(localStorage.getItem(first)!);
    localStorage.setItem(first, JSON.stringify({ ...envelope, at: Date.now() - DATA_MAX_AGE_MS - 1 }));
    expect(pruneDataCache()).toEqual(["expired"]);
    expect(dataKeys()).toHaveLength(1);
  });

  it("tracks nothing when there is nothing to clear", () => {
    writeCached("habits", [1]);
    expect(pruneDataCache()).toEqual([]);
    expect(track).not.toHaveBeenCalled();
  });
});

describe("wipes", () => {
  it("wipes on logout through the user-scoped reset", () => {
    writeCached("habits", [1]);
    resetUserScopedState("logout");
    expect(dataKeys()).toEqual([]);
    expect(track).toHaveBeenCalledWith("cache_cleared", { reason: "logout" });
  });

  it("wipes on user switch", () => {
    writeCached("habits", [1]);
    signIn("user-b");
    resetUserScopedState("user_switch");
    expect(dataKeys()).toEqual([]);
    expect(track).toHaveBeenCalledWith("cache_cleared", { reason: "user_switch" });
  });

  it("only touches its own keys", () => {
    localStorage.setItem("theme", "dark");
    writeCached("habits", [1]);
    expect(wipeDataCache("rapid_refresh")).toBe(1);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(localStorage.getItem("access_token")).toBe(token("user-a"));
  });

  it("drops persisted copies after a mutation", () => {
    writeCached("habits", [1]);
    discardAfterMutation();
    expect(dataKeys()).toEqual([]);
  });
});

describe("persistStore", () => {
  interface State {
    items: number[];
    loaded: boolean;
    other: number;
  }

  function makeStore(name: string) {
    const store = create<State>(() => ({ items: [], loaded: false, other: 0 }));
    persistStore(store, {
      name,
      deps: (s) => [s.items],
      pick: (s) => (s.loaded ? s.items : undefined),
      apply: (items: number[]) => ({ items, loaded: true }),
    });
    return store;
  }

  it("persists loaded state and hydrates a new store from it", async () => {
    const first = makeStore("list-1");
    first.setState({ items: [1, 2], loaded: true });
    await flush();
    expect(readCached("list-1")).toEqual([1, 2]);

    hydratePersistedStores();
    const second = makeStore("list-1");
    expect(second.getState()).toMatchObject({ items: [1, 2], loaded: true });
  });

  it("persists mutations so a reload sees post-mutation data", async () => {
    const store = makeStore("list-2");
    store.setState({ items: [1], loaded: true });
    await flush();
    discardAfterMutation();
    store.setState((s) => ({ items: [...s.items, 2] }));
    await flush();
    expect(readCached("list-2")).toEqual([1, 2]);
  });

  it("ignores changes outside the persisted slice", async () => {
    const store = makeStore("list-3");
    store.setState({ other: 5 });
    await flush();
    expect(readCached("list-3")).toBeNull();
  });

  it("does not write state that changed during a wipe", async () => {
    const store = makeStore("list-4");
    store.setState({ items: [9], loaded: true });
    wipeDataCache("logout");
    await flush();
    expect(readCached("list-4")).toBeNull();
  });

  it("does not write one user's state under another user", async () => {
    const store = makeStore("list-5");
    store.setState({ items: [7], loaded: true });
    signIn("user-b");
    await flush();
    expect(readCached("list-5")).toBeNull();
    signIn("user-a");
    expect(readCached("list-5")).toBeNull();
  });

  it("does not hydrate another user's data", async () => {
    const store = makeStore("list-6");
    store.setState({ items: [3], loaded: true });
    await flush();
    signIn("user-b");
    hydratePersistedStores();
    const other = makeStore("list-6");
    expect(other.getState().items).toEqual([]);
  });

  it("does not refresh the timestamp just by hydrating", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    const store = makeStore("list-7");
    store.setState({ items: [1], loaded: true });
    await flush();
    vi.setSystemTime(Date.now() + DATA_MAX_AGE_MS - 1000);
    hydratePersistedStores();
    makeStore("list-7");
    await flush();
    vi.setSystemTime(Date.now() + 2000);
    expect(readCached("list-7")).toBeNull();
  });
});

describe("build changes", () => {
  it("ignores and prunes entries written by another build", () => {
    localStorage.setItem(
      `upfler-data:${DATA_SCHEMA_VERSION}:user-a:habits`,
      JSON.stringify({ v: DATA_SCHEMA_VERSION, b: "older-build", uid: "user-a", at: Date.now(), data: [1] }),
    );
    expect(readCached("habits")).toBeNull();
    localStorage.setItem(
      `upfler-data:${DATA_SCHEMA_VERSION}:user-a:tasks`,
      JSON.stringify({ v: DATA_SCHEMA_VERSION, b: "older-build", uid: "user-a", at: Date.now(), data: [1] }),
    );
    writeCached("goals", [2]);
    expect(pruneDataCache()).toEqual(["new_build"]);
    expect(dataKeys()).toHaveLength(1);
    expect(track).toHaveBeenCalledWith("cache_cleared", { reason: "new_build" });
  });

  it("does not report a new build when the build is unchanged", () => {
    writeCached("goals", [2]);
    pruneDataCache();
    expect(track).not.toHaveBeenCalled();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({ reportError: vi.fn(), track: vi.fn(), resetAnalytics: vi.fn() }));

let monotonic = 0;

async function setup() {
  vi.resetModules();
  const { default: api } = await import("@/core/api/client");
  const prefetchModule = await import("@/core/api/prefetch");
  const { resetUserScopedState } = await import("@/core/session/userScope");
  const urls: string[] = [];
  api.defaults.adapter = async (config) => {
    urls.push(`${config.url}?${new URLSearchParams(config.params ?? {}).toString()}`);
    return { data: { n: urls.length }, status: 200, statusText: "OK", headers: {}, config };
  };
  return { ...prefetchModule, resetUserScopedState, urls };
}

beforeEach(() => {
  localStorage.clear();
  monotonic = 1_000;
  vi.spyOn(performance, "now").mockImplementation(() => monotonic);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("prefetch", () => {
  it("hands a prefetched response to the first matching request only", async () => {
    const { prefetch, getWithPrefetch, urls } = await setup();
    prefetch("/goals/me", { size: 100, page: 1 });
    const first = await getWithPrefetch<{ n: number }>("/goals/me", { params: { page: 1, size: 100 } });
    expect(first.data.n).toBe(1);
    const second = await getWithPrefetch<{ n: number }>("/goals/me", { params: { page: 1, size: 100 } });
    expect(second.data.n).toBe(2);
    expect(urls).toHaveLength(2);
  });

  it("does not reuse a prefetch with different params", async () => {
    const { prefetch, getWithPrefetch, urls } = await setup();
    prefetch("/social/feed", { filter: "all", page: 1, size: 20 });
    await getWithPrefetch("/social/feed", { params: { filter: "following", page: 1, size: 20 } });
    expect(urls).toHaveLength(2);
  });

  it("drops a prefetch older than 30 seconds", async () => {
    const { prefetch, getWithPrefetch, urls } = await setup();
    prefetch("/users/me");
    monotonic += 31_000;
    const res = await getWithPrefetch<{ n: number }>("/users/me");
    expect(res.data.n).toBe(2);
    expect(urls).toHaveLength(2);
  });

  it("forgets prefetched data when the user scope resets", async () => {
    const { prefetch, getWithPrefetch, resetUserScopedState, urls } = await setup();
    prefetch("/users/me");
    resetUserScopedState("logout");
    const res = await getWithPrefetch<{ n: number }>("/users/me");
    expect(res.data.n).toBe(2);
    expect(urls).toHaveLength(2);
  });
});

describe("cancelPrefetch", () => {
  it("aborts a pending prefetch so the next request fetches fresh", async () => {
    const { prefetch, cancelPrefetch, getWithPrefetch, urls } = await setup();
    prefetch("/social/users/ghost/posts", { page: 1, size: 10 });
    cancelPrefetch("/social/users/ghost/posts", { page: 1, size: 10 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(urls).toHaveLength(0);
    const res = await getWithPrefetch<{ n: number }>("/social/users/ghost/posts", {
      params: { page: 1, size: 10 },
    });
    expect(urls).toHaveLength(1);
    expect(res.data.n).toBe(1);
  });

  it("forgets a prefetch that already finished", async () => {
    const { prefetch, cancelPrefetch, getWithPrefetch, urls } = await setup();
    prefetch("/social/users/ghost/posts", { page: 1, size: 10 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    cancelPrefetch("/social/users/ghost/posts", { page: 1, size: 10 });
    await getWithPrefetch("/social/users/ghost/posts", { params: { page: 1, size: 10 } });
    expect(urls).toHaveLength(2);
  });

  it("ignores keys that were never prefetched", async () => {
    const { cancelPrefetch } = await setup();
    expect(() => cancelPrefetch("/nothing")).not.toThrow();
  });
});

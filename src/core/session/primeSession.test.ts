import { beforeEach, describe, expect, it, vi } from "vitest";

const prefetch = vi.fn();

vi.mock("@/core/api/prefetch", () => ({
  prefetch: (...args: unknown[]) => prefetch(...args),
}));

async function load() {
  vi.resetModules();
  return import("@/core/session/primeSession");
}

const primed = () => prefetch.mock.calls.map((call) => call[0] as string);

beforeEach(() => {
  prefetch.mockReset();
  localStorage.clear();
  localStorage.setItem("access_token", "token");
});

describe("primeSession", () => {
  it("does nothing without a session", async () => {
    localStorage.clear();
    const { primeSession } = await load();
    primeSession("/home");
    expect(prefetch).not.toHaveBeenCalled();
  });

  it("primes dashboard and page data, ignoring query and hash", async () => {
    const { primeSession } = await load();
    primeSession("/home/?tab=1#top");
    expect(primed()).toEqual(
      expect.arrayContaining(["/users/me", "/xp/me", "/pets/me", "/social/feed", "/habits/me", "/goals/me", "/tasks/me"]),
    );
  });

  it("primes only the feed for Home on phones", async () => {
    const matchMedia = vi
      .spyOn(window, "matchMedia")
      .mockReturnValue({ matches: false } as MediaQueryList);
    const { primeSession } = await load();
    primeSession("/home");
    matchMedia.mockRestore();
    expect(primed()).toContain("/social/feed");
    for (const url of ["/habits/me", "/goals/me", "/tasks/me", "/users/suggested"]) {
      expect(primed()).not.toContain(url);
    }
  });

  it("primes a profile page", async () => {
    const { primeSession } = await load();
    primeSession("/u/maya_runs");
    expect(primed()).toEqual(["/users/me", "/users/profile/maya_runs", "/social/users/maya_runs/posts"]);
  });

  it("skips profile paths that are not plain usernames", async () => {
    const { primeSession } = await load();
    primeSession("/u/..%2F..%2Fadmin");
    primeSession("/u/maya%20runs");
    primeSession("/u/..");
    expect(primed()).toEqual([]);
  });

  it("never throws on a malformed profile path", async () => {
    const { primeSession } = await load();
    expect(() => primeSession("/u/abc%")).not.toThrow();
  });

  it("never throws when a prefetch fails synchronously", async () => {
    prefetch.mockImplementation(() => {
      throw new Error("boom");
    });
    const { primeSession, primeUserProfile } = await load();
    expect(() => primeSession("/home")).not.toThrow();
    expect(() => primeUserProfile("demo")).not.toThrow();
  });
});

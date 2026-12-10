import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({ track: vi.fn(), resetAnalytics: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("kill switch", () => {
  it("stops persisting and wipes saved data at boot", async () => {
    vi.stubEnv("VITE_SW_KILL", "1");
    vi.resetModules();
    localStorage.clear();
    localStorage.setItem("access_token", `h.${btoa(JSON.stringify({ sub: "user-a" }))}.s`);
    localStorage.setItem("upfler-data:1:user-a:habits", JSON.stringify({ v: 1, b: "test", uid: "user-a", at: Date.now(), data: [1] }));
    const cache = await import("@/core/cache/dataCache");
    expect(cache.readCached("habits")).toBeNull();
    cache.pruneDataCache();
    expect(Object.keys(localStorage).filter((key) => key.startsWith("upfler-data:"))).toEqual([]);
    expect(cache.writeCached("habits", [1])).toBe(false);
    expect(localStorage.getItem("access_token")).not.toBeNull();
  });
});

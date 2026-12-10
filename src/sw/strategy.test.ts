import { describe, expect, it } from "vitest";
import { cacheName, classifyRequest, isStaleCache, settleWithin, shellMatchesBuild } from "@/sw/strategy";

const origin = "https://upfler.com";
const precache = new Set(["/shell.html", "/assets/index-abc.js", "/favicon-48.png"]);
const req = (path: string, mode = "cors", method = "GET") => ({ url: `${origin}${path}`, mode, method });

describe("classifyRequest", () => {
  it("handles app navigations", () => {
    expect(classifyRequest(req("/home", "navigate"), origin, precache)).toBe("navigate");
    expect(classifyRequest(req("/u/maya?tab=1", "navigate"), origin, precache)).toBe("navigate");
  });

  it("serves precached assets", () => {
    expect(classifyRequest(req("/assets/index-abc.js"), origin, precache)).toBe("asset");
    expect(classifyRequest(req("/favicon-48.png", "no-cors"), origin, precache)).toBe("asset");
  });

  it("runtime-caches hashed assets left out of the precache", () => {
    expect(classifyRequest(req("/assets/HabitTrendChart-123.js"), origin, precache)).toBe("asset");
  });

  it("never touches the API", () => {
    expect(classifyRequest(req("/api/users/me"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/api/users/me", "navigate"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/api"), origin, precache)).toBeNull();
  });

  it("never touches other origins such as PostHog", () => {
    const posthog = { url: "https://us.i.posthog.com/e/", mode: "cors", method: "GET" };
    expect(classifyRequest(posthog, origin, precache)).toBeNull();
    const assets = { url: "https://us-assets.i.posthog.com/array/x.js", mode: "no-cors", method: "GET" };
    expect(classifyRequest(assets, origin, precache)).toBeNull();
  });

  it("ignores writes, version checks, the worker itself and unknown files", () => {
    expect(classifyRequest(req("/assets/index-abc.js", "cors", "POST"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/version.json"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/sw.js"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/assets/index-abc.js?x=1"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/sitemap.xml", "navigate"), origin, precache)).toBeNull();
    expect(classifyRequest(req("/icon-light-1024.png"), origin, precache)).toBeNull();
  });
});

describe("cache housekeeping", () => {
  it("marks only other builds' precaches as stale", () => {
    const current = cacheName("b2");
    expect(isStaleCache(cacheName("b1"), current)).toBe(true);
    expect(isStaleCache(current, current)).toBe(false);
    expect(isStaleCache("someone-else", current)).toBe(false);
  });

  it("accepts a shell only when it loads this build's entry", () => {
    const html = '<script type="module" crossorigin src="/assets/index-abc.js"></script>';
    expect(shellMatchesBuild(html, "/assets/index-abc.js")).toBe(true);
    expect(shellMatchesBuild(html, "/assets/index-xyz.js")).toBe(false);
    expect(shellMatchesBuild(html, "")).toBe(false);
  });
});

describe("settleWithin", () => {
  it("resolves the value, or null on timeout or failure", async () => {
    expect(await settleWithin(Promise.resolve(1), 50)).toBe(1);
    expect(await settleWithin(new Promise(() => {}), 10)).toBeNull();
    expect(await settleWithin(Promise.reject(new Error("x")), 50)).toBeNull();
  });
});

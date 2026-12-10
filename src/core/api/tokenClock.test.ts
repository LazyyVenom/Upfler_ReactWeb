import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const REAL_NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const SKEW_MS = 20 * 60_000;

function jwt(claims: Record<string, number>) {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encode({ alg: "HS256" })}.${encode(claims)}.sig`;
}

const serverSeconds = (offsetSeconds = 0) => Math.floor(REAL_NOW / 1000) + offsetSeconds;

let monotonic = 0;

async function load() {
  vi.resetModules();
  return import("@/core/api/tokenClock");
}

beforeEach(() => {
  localStorage.clear();
  monotonic = 1_000_000;
  vi.spyOn(performance, "now").mockImplementation(() => monotonic);
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("needsProactiveRefresh", () => {
  it("refreshes a token that is expired on the server clock", async () => {
    vi.setSystemTime(REAL_NOW);
    const { needsProactiveRefresh } = await load();
    expect(needsProactiveRefresh(jwt({ iat: serverSeconds(-900), exp: serverSeconds(-1) }))).toBe(true);
    expect(needsProactiveRefresh(jwt({ iat: serverSeconds(-60), exp: serverSeconds(840) }))).toBe(false);
  });

  it("uses the server offset learned from a fresh token when the local clock runs ahead", async () => {
    vi.setSystemTime(REAL_NOW + SKEW_MS);
    const { needsProactiveRefresh, noteTokenIssued } = await load();
    const issued = jwt({ iat: serverSeconds(), exp: serverSeconds(900) });
    noteTokenIssued(issued);
    monotonic += 5 * 60_000;
    vi.setSystemTime(REAL_NOW + SKEW_MS + 5 * 60_000);
    expect(needsProactiveRefresh(issued)).toBe(false);
    monotonic += 10 * 60_000;
    vi.setSystemTime(REAL_NOW + SKEW_MS + 15 * 60_000);
    expect(needsProactiveRefresh(issued)).toBe(true);
  });

  it("keeps the learned offset across reloads", async () => {
    vi.setSystemTime(REAL_NOW + SKEW_MS);
    const first = await load();
    first.noteTokenIssued(jwt({ iat: serverSeconds(), exp: serverSeconds(900) }));
    const second = await load();
    const stored = jwt({ iat: serverSeconds(-300), exp: serverSeconds(600) });
    expect(second.needsProactiveRefresh(stored)).toBe(false);
  });

  it("never refreshes again within a minute of the last issued token", async () => {
    vi.setSystemTime(REAL_NOW + SKEW_MS);
    const { needsProactiveRefresh, noteTokenIssued } = await load();
    const expiredLooking = jwt({ exp: serverSeconds(-60) });
    noteTokenIssued(expiredLooking);
    expect(needsProactiveRefresh(expiredLooking)).toBe(false);
    monotonic += 61_000;
    expect(needsProactiveRefresh(expiredLooking)).toBe(true);
  });

  it("ignores tokens it cannot read", async () => {
    vi.setSystemTime(REAL_NOW);
    const { needsProactiveRefresh } = await load();
    expect(needsProactiveRefresh("not-a-jwt")).toBe(false);
  });
});

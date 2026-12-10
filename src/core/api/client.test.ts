import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({ reportError: vi.fn(), track: vi.fn() }));

const REAL_NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const SKEW_MS = 20 * 60_000;
const serverSeconds = (offsetSeconds = 0) => Math.floor(REAL_NOW / 1000) + offsetSeconds;

function jwt(claims: Record<string, number | string>) {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encode({ alg: "HS256" })}.${encode(claims)}.sig`;
}

async function setup() {
  vi.resetModules();
  const axios = (await import("axios")).default;
  const { default: api } = await import("@/core/api/client");
  const sent: (string | undefined)[] = [];
  api.defaults.adapter = async (config) => {
    sent.push(String(config.headers.Authorization));
    return { data: {}, status: 200, statusText: "OK", headers: {}, config };
  };
  let issued = 0;
  const post = vi.spyOn(axios, "post").mockImplementation(async () => {
    issued += 1;
    return {
      data: {
        access_token: jwt({ sub: "u1", iat: serverSeconds(), exp: serverSeconds(900), n: issued }),
        refresh_token: `refresh-${issued}`,
      },
    };
  });
  return { api, post, sent };
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("proactive token refresh", () => {
  it("refreshes an expired token once before sending, then reuses the new one", async () => {
    vi.setSystemTime(REAL_NOW);
    localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-1000), exp: serverSeconds(-100) }));
    localStorage.setItem("refresh_token", "refresh-0");
    const { api, post, sent } = await setup();
    await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);
    expect(post).toHaveBeenCalledTimes(1);
    expect(sent.every((h) => h === `Bearer ${localStorage.getItem("access_token")}`)).toBe(true);
  });

  it("does not rotate on every request when the local clock runs far ahead", async () => {
    vi.setSystemTime(REAL_NOW + SKEW_MS);
    localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-300), exp: serverSeconds(600) }));
    localStorage.setItem("refresh_token", "refresh-0");
    let monotonic = 1_000_000;
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const { api, post } = await setup();
    for (let i = 0; i < 5; i++) {
      await api.get(`/r${i}`);
      monotonic += 90_000;
      vi.setSystemTime(REAL_NOW + SKEW_MS + (i + 1) * 90_000);
    }
    expect(post.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("leaves a valid token alone", async () => {
    vi.setSystemTime(REAL_NOW);
    localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-120), exp: serverSeconds(780) }));
    localStorage.setItem("refresh_token", "refresh-0");
    const { api, post } = await setup();
    await api.get("/a");
    expect(post).not.toHaveBeenCalled();
  });
});

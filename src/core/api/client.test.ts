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

interface Sent {
  url: string;
  method: string;
  auth: string | undefined;
  contentType: string | undefined;
  body: string | undefined;
}

type Handler = (sent: Sent, init: RequestInit) => Response | Promise<Response>;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

function freshPair(n: number) {
  return {
    access_token: jwt({ sub: "u1", iat: serverSeconds(), exp: serverSeconds(900), n }),
    refresh_token: `refresh-${n}`,
  };
}

async function setup(handler: Handler = () => json({})) {
  vi.resetModules();
  const sent: Sent[] = [];
  let issued = 0;
  const refreshes: string[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const headers = (init.headers ?? {}) as Record<string, string>;
    const entry: Sent = {
      url,
      method: init.method ?? "GET",
      auth: headers.Authorization,
      contentType: headers["Content-Type"],
      body: typeof init.body === "string" ? init.body : undefined,
    };
    if (init.signal?.aborted) throw new DOMException("aborted", "AbortError");
    if (url.endsWith("/auth/refresh-token")) {
      refreshes.push(JSON.parse(entry.body ?? "{}").refresh_token);
      issued += 1;
      return json(freshPair(issued));
    }
    sent.push(entry);
    return handler(entry, init);
  });
  const client = await import("@/core/api/client");
  const http = await import("@/core/api/http");
  const onRefresh = vi.fn();
  const onFailure = vi.fn();
  client.setAuthHandlers({ onRefresh, onFailure });
  return { api: client.default, client, http, sent, refreshes, onRefresh, onFailure };
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(REAL_NOW);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function signIn() {
  localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-120), exp: serverSeconds(780) }));
  localStorage.setItem("refresh_token", "refresh-0");
}

describe("proactive token refresh", () => {
  it("refreshes an expired token once before sending, then reuses the new one", async () => {
    localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-1000), exp: serverSeconds(-100) }));
    localStorage.setItem("refresh_token", "refresh-0");
    const { api, sent, refreshes } = await setup();
    await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);
    expect(refreshes).toHaveLength(1);
    expect(sent.every((s) => s.auth === `Bearer ${localStorage.getItem("access_token")}`)).toBe(true);
  });

  it("does not rotate on every request when the local clock runs far ahead", async () => {
    vi.setSystemTime(REAL_NOW + SKEW_MS);
    localStorage.setItem("access_token", jwt({ sub: "u1", iat: serverSeconds(-300), exp: serverSeconds(600) }));
    localStorage.setItem("refresh_token", "refresh-0");
    let monotonic = 1_000_000;
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const { api, refreshes } = await setup();
    for (let i = 0; i < 5; i++) {
      await api.get(`/r${i}`);
      monotonic += 90_000;
      vi.setSystemTime(REAL_NOW + SKEW_MS + (i + 1) * 90_000);
    }
    expect(refreshes.length).toBeLessThanOrEqual(1);
  });

  it("leaves a valid token alone", async () => {
    signIn();
    const { api, refreshes } = await setup();
    await api.get("/a");
    expect(refreshes).toHaveLength(0);
  });
});

describe("requests", () => {
  it("sends the bearer token and resolves the base url", async () => {
    signIn();
    const { api, sent } = await setup(() => json({ ok: true }));
    const res = await api.get<{ ok: boolean }>("/users/me");
    expect(res.data).toEqual({ ok: true });
    expect(res.status).toBe(200);
    expect(sent[0].url).toBe("https://api.test/users/me");
    expect(sent[0].auth).toBe(`Bearer ${localStorage.getItem("access_token")}`);
  });

  it("omits the auth header when signed out", async () => {
    const { api, sent } = await setup();
    await api.get("/habits/templates");
    expect(sent[0].auth).toBeUndefined();
  });

  it("serializes params like axios", async () => {
    const { api, sent } = await setup();
    await api.get("/search", {
      params: { query: "a b&c", size: 5, empty: undefined, none: null, flag: false, ids: [1, 2], at: new Date(Date.UTC(2026, 0, 2)) },
    });
    expect(sent[0].url).toBe(
      "https://api.test/search?query=a+b%26c&size=5&flag=false&ids[]=1&ids[]=2&at=2026-01-02T00:00:00.000Z",
    );
  });

  it("sends JSON bodies, including on delete", async () => {
    const { api, sent } = await setup();
    await api.post("/tasks", { title: "x" });
    await api.delete("/users/me", { data: { confirm: true } });
    expect(sent[0]).toMatchObject({ method: "POST", contentType: "application/json", body: '{"title":"x"}' });
    expect(sent[1]).toMatchObject({ method: "DELETE", contentType: "application/json", body: '{"confirm":true}' });
  });

  it("returns an empty string body for 204", async () => {
    const { api } = await setup(() => new Response(null, { status: 204 }));
    const res = await api.delete("/tasks/1");
    expect(res.status).toBe(204);
    expect(res.data).toBe("");
  });

  it("discards cached reads after a successful mutation only", async () => {
    const { api } = await setup();
    const cache = await import("@/core/cache/dataCache");
    const discard = vi.spyOn(cache, "discardAfterMutation");
    await api.get("/tasks/me");
    await api.post("/auth/logout", {});
    expect(discard).not.toHaveBeenCalled();
    await api.patch("/tasks/1", { done: true });
    expect(discard).toHaveBeenCalledTimes(1);
  });
});

describe("errors", () => {
  it("rejects non-2xx with the axios error shape", async () => {
    const { api, http } = await setup(() => json({ detail: "Not found" }, 404));
    const error = await api.get("/habits/x").catch((e: unknown) => e);
    expect(http.isHttpError(error)).toBe(true);
    expect(error).toMatchObject({
      message: "Request failed with status code 404",
      code: "ERR_BAD_REQUEST",
      status: 404,
      response: { status: 404, data: { detail: "Not found" } },
      config: { url: "/habits/x", method: "get" },
    });
    expect(http.isCancel(error)).toBe(false);
  });

  it("marks server errors as bad responses", async () => {
    const { api } = await setup(() => json({ detail: "boom" }, 503));
    await expect(api.get("/feed")).rejects.toMatchObject({ code: "ERR_BAD_RESPONSE", response: { status: 503 } });
  });

  it("reports network failures without a response", async () => {
    const { api, http } = await setup(() => {
      throw new TypeError("Failed to fetch");
    });
    const error = await api.get("/feed").catch((e: unknown) => e);
    expect(http.isHttpError(error)).toBe(true);
    expect(error).toMatchObject({ message: "Network Error", code: "ERR_NETWORK", response: undefined });
  });

  it("turns aborts into cancellations", async () => {
    const { api, http } = await setup();
    const controller = new AbortController();
    controller.abort();
    const error = await api.get("/feed", { signal: controller.signal }).catch((e: unknown) => e);
    expect(http.isCancel(error)).toBe(true);
    expect(http.isHttpError(error)).toBe(true);
  });

  it("keeps non-JSON bodies as text", async () => {
    const { api } = await setup(() => new Response("Bad Gateway", { status: 502 }));
    await expect(api.get("/feed")).rejects.toMatchObject({ response: { data: "Bad Gateway" } });
  });

  it("shows a toast on 429", async () => {
    const { api } = await setup(() => json({ detail: "slow down" }, 429));
    const { useToastStore } = await import("@/shared/store/toastStore");
    const { RATE_LIMIT_MESSAGE } = await import("@/core/api/errors");
    await expect(api.post("/tasks", {})).rejects.toMatchObject({ response: { status: 429 } });
    expect(useToastStore.getState().toasts.map((t) => t.text)).toContain(RATE_LIMIT_MESSAGE);
  });

  it("maps errors through getApiError and failure kinds", async () => {
    const { api } = await setup(() => json({ detail: [{ msg: "too short", loc: ["body", "title"] }] }, 422));
    const { getApiError } = await import("@/core/api/errors");
    const { failureKindFromError, isMissingError } = await import("@/shared/components/Failure/failureKind");
    const error = await api.post("/tasks", {}).catch((e: unknown) => e);
    expect(getApiError(error, "fallback")).toBe("title: too short");
    expect(isMissingError(error)).toBe(true);
    expect(failureKindFromError(error)).toBe("server");
  });
});

describe("refresh on 401", () => {
  it("refreshes once for concurrent 401s and retries each request with the new token", async () => {
    signIn();
    const stale = localStorage.getItem("access_token");
    const { api, sent, refreshes, onRefresh } = await setup((s) =>
      s.auth === `Bearer ${stale}` ? json({ detail: "expired" }, 401) : json({ url: s.url }),
    );
    const results = await Promise.all([api.get("/a"), api.get("/b"), api.post("/c", { x: 1 })]);
    expect(refreshes).toEqual(["refresh-0"]);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    const fresh = localStorage.getItem("access_token");
    expect(fresh).not.toBe(stale);
    expect(localStorage.getItem("refresh_token")).toBe("refresh-1");
    expect(results.map((r) => (r.data as { url: string }).url)).toEqual([
      "https://api.test/a",
      "https://api.test/b",
      "https://api.test/c",
    ]);
    const retried = sent.filter((s) => s.auth === `Bearer ${fresh}`);
    expect(retried).toHaveLength(3);
    expect(retried.find((s) => s.method === "POST")?.body).toBe('{"x":1}');
  });

  it("does not retry a request twice", async () => {
    signIn();
    const { api, refreshes, sent } = await setup(() => json({ detail: "nope" }, 401));
    await expect(api.get("/a")).rejects.toMatchObject({ response: { status: 401 } });
    expect(refreshes).toHaveLength(1);
    expect(sent).toHaveLength(2);
  });

  it("never refreshes for auth endpoints", async () => {
    signIn();
    const { api, refreshes } = await setup(() => json({ detail: "bad" }, 401));
    await expect(api.post("/auth/login", {})).rejects.toMatchObject({ response: { status: 401 } });
    expect(refreshes).toHaveLength(0);
  });

  it("ends the session when the refresh token is rejected", async () => {
    signIn();
    vi.resetModules();
    const sent: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      sent.push(url);
      if (url.endsWith("/auth/refresh-token")) return json({ detail: "revoked" }, 401);
      return json({ detail: "expired" }, 401);
    });
    const client = await import("@/core/api/client");
    const http = await import("@/core/api/http");
    const onFailure = vi.fn();
    client.setAuthHandlers({ onRefresh: vi.fn(), onFailure });
    const error = await client.default.get("/a").catch((e: unknown) => e);
    expect(http.isCancel(error)).toBe(true);
    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("access_token")).toBeNull();
    expect(localStorage.getItem("refresh_token")).toBeNull();
  });

  it("cancels responses that arrive after sign-out", async () => {
    signIn();
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { api, client, http } = await setup(async () => {
      await gate;
      return json({ ok: true });
    });
    const pending = api.get("/a").catch((e: unknown) => e);
    await Promise.resolve();
    await Promise.resolve();
    client.resetAuthState();
    release();
    expect(http.isCancel(await pending)).toBe(true);
  });
});

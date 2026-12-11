import { HttpError } from "@/core/api/http";
import { beforeEach, describe, expect, it, vi } from "vitest";

const exchangeGoogleCode = vi.fn();

vi.mock("@/features/auth/services/sessionApi", () => ({
  exchangeGoogleCode: (...args: unknown[]) => exchangeGoogleCode(...args),
}));

const PENDING_KEY = "upfler-google-pending";
const TOKENS = { access_token: "access", refresh_token: "refresh", token_type: "bearer" };

type PkceModule = typeof import("./googlePkce");

async function loadModule(): Promise<PkceModule> {
  vi.resetModules();
  return import("./googlePkce");
}

async function s256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  let binary = "";
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function stored(): Record<string, { verifier: string; username: string | null; returnPath: string | null; createdAt: number }> {
  return JSON.parse(localStorage.getItem(PENDING_KEY) ?? "{}");
}

function setCreatedAt(handle: string, createdAt: number) {
  const pending = stored();
  pending[handle].createdAt = createdAt;
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

async function redeemWith(mod: PkceModule, query: string) {
  window.history.replaceState(null, "", `/google-callback?${query}`);
  mod.finishGoogleSignIn();
  const result = await mod.completeGoogleSignIn();
  mod.finishGoogleSignIn();
  return result;
}

function httpError(status: number, detail?: string) {
  const config = { url: "/auth/google/exchange", method: "post" };
  return new HttpError("failed", String(status), config, {
    status,
    statusText: "",
    headers: new Headers(),
    config,
    data: detail ? { detail } : {},
  });
}

beforeEach(() => {
  localStorage.clear();
  exchangeGoogleCode.mockReset();
  exchangeGoogleCode.mockResolvedValue(TOKENS);
  window.history.replaceState(null, "", "/login");
});

describe("safeReturnPath", () => {
  it("keeps same-origin paths and drops everything else", async () => {
    const { safeReturnPath } = await loadModule();
    expect(safeReturnPath("/habits/1?tab=2")).toBe("/habits/1?tab=2");
    expect(safeReturnPath("//evil.com")).toBeNull();
    expect(safeReturnPath("https://evil.com")).toBeNull();
    expect(safeReturnPath("")).toBeNull();
    expect(safeReturnPath(null)).toBeNull();
    expect(safeReturnPath(42)).toBeNull();
  });
});

describe("createGoogleChallenge", () => {
  it("stores the verifier under its S256 challenge with username and return path", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: "sam", returnPath: "/tasks" });
    const entry = stored()[handle];
    expect(handle).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(entry.verifier).toHaveLength(64);
    expect(await s256(entry.verifier)).toBe(handle);
    expect(entry.username).toBe("sam");
    expect(entry.returnPath).toBe("/tasks");
  });

  it("drops an unsafe return path", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: "//evil.com" });
    expect(stored()[handle].returnPath).toBeNull();
  });

  it("recovers from corrupted storage", async () => {
    localStorage.setItem(PENDING_KEY, "not json");
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    expect(Object.keys(stored())).toEqual([handle]);
  });

  it("keeps several pending entries but only the newest five", async () => {
    const mod = await loadModule();
    const handles: string[] = [];
    for (let i = 0; i < 7; i++) {
      handles.push(await mod.createGoogleChallenge({ username: null, returnPath: null }));
      setCreatedAt(handles[i], Date.now() - (7 - i) * 1000);
    }
    expect(Object.keys(stored()).sort()).toEqual(handles.slice(2).sort());
  });

  it("drops expired entries when writing", async () => {
    const mod = await loadModule();
    const old = await mod.createGoogleChallenge({ username: null, returnPath: null });
    setCreatedAt(old, Date.now() - 11 * 60 * 1000);
    const fresh = await mod.createGoogleChallenge({ username: null, returnPath: null });
    expect(Object.keys(stored())).toEqual([fresh]);
  });
});

describe("completeGoogleSignIn", () => {
  it("picks the verifier and username that match the flow handle", async () => {
    const mod = await loadModule();
    const first = await mod.createGoogleChallenge({ username: "first_user", returnPath: "/tasks" });
    const second = await mod.createGoogleChallenge({ username: "second_user", returnPath: null });

    const result = await redeemWith(mod, `code=c1&flow=${first}`);

    expect(result).toEqual({ ok: true, tokens: TOKENS, returnPath: "/tasks" });
    expect(exchangeGoogleCode).toHaveBeenCalledTimes(1);
    const [code, verifier, username] = exchangeGoogleCode.mock.calls[0];
    expect(code).toBe("c1");
    expect(await s256(verifier)).toBe(first);
    expect(username).toBe("first_user");
    expect(Object.keys(stored())).toEqual([second]);
  });

  it("redeems the newer of two entries too", async () => {
    const mod = await loadModule();
    const first = await mod.createGoogleChallenge({ username: "first_user", returnPath: null });
    const second = await mod.createGoogleChallenge({ username: "second_user", returnPath: null });

    await redeemWith(mod, `code=c2&flow=${second}`);

    const [, verifier, username] = exchangeGoogleCode.mock.calls[0];
    expect(await s256(verifier)).toBe(second);
    expect(username).toBe("second_user");
    expect(Object.keys(stored())).toEqual([first]);
  });

  it("uses the only pending entry when the redirect has no flow", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: "solo", returnPath: null });

    const result = await redeemWith(mod, "code=c3");

    expect(result.ok).toBe(true);
    const [, verifier, username] = exchangeGoogleCode.mock.calls[0];
    expect(await s256(verifier)).toBe(handle);
    expect(username).toBe("solo");
    expect(stored()).toEqual({});
  });

  it("fails as missing_flow when flow is absent and several entries are pending", async () => {
    const mod = await loadModule();
    await mod.createGoogleChallenge({ username: null, returnPath: null });
    await mod.createGoogleChallenge({ username: null, returnPath: null });

    const result = await redeemWith(mod, "code=c4");

    expect(result).toMatchObject({ ok: false, kind: "expired", reason: "missing_flow" });
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
    expect(Object.keys(stored())).toHaveLength(2);
  });

  it("fails as missing_flow when flow is absent and nothing is pending", async () => {
    const mod = await loadModule();
    const result = await redeemWith(mod, "code=c5");
    expect(result).toMatchObject({ ok: false, kind: "expired", reason: "missing_flow" });
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
  });

  it("fails as missing_verifier for an unknown flow", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });

    const result = await redeemWith(mod, `code=c6&flow=${"A".repeat(43)}`);

    expect(result).toMatchObject({ ok: false, kind: "expired", reason: "missing_verifier" });
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
    expect(Object.keys(stored())).toEqual([handle]);
  });

  it("treats an entry older than ten minutes as expired", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    setCreatedAt(handle, Date.now() - 10 * 60 * 1000 - 1);

    const result = await redeemWith(mod, `code=c7&flow=${handle}`);

    expect(result).toMatchObject({ ok: false, kind: "expired", reason: "missing_verifier" });
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
  });

  it("removes only the flow's entry on a server error", async () => {
    const mod = await loadModule();
    const failed = await mod.createGoogleChallenge({ username: null, returnPath: null });
    const other = await mod.createGoogleChallenge({ username: null, returnPath: null });

    const result = await redeemWith(mod, `error=no_email&flow=${failed}`);

    expect(result).toMatchObject({ ok: false, kind: "failed", reason: "no_email" });
    expect(Object.keys(stored())).toEqual([other]);
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
  });

  it("maps access_denied to cancelled", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    const result = await redeemWith(mod, `error=access_denied&flow=${handle}`);
    expect(result).toMatchObject({ ok: false, kind: "cancelled", reason: "access_denied" });
    expect(stored()).toEqual({});
  });

  it.each([
    [400, "expired", "exchange_400"],
    [409, "exists", "exchange_409"],
    [429, "rateLimited", "exchange_429"],
    [500, "failed", "exchange_500"],
  ])("maps exchange status %i to %s and clears the entry", async (status, kind, reason) => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    exchangeGoogleCode.mockRejectedValueOnce(httpError(status, "An account exists"));

    const result = await redeemWith(mod, `code=c8&flow=${handle}`);

    expect(result).toMatchObject({ ok: false, kind, reason });
    if (status === 409) expect(result).toMatchObject({ detail: "An account exists" });
    expect(stored()).toEqual({});
  });

  it("exchanges once however often it is called", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    window.history.replaceState(null, "", `/google-callback?code=c9&flow=${handle}`);

    const first = mod.completeGoogleSignIn();
    const second = mod.completeGoogleSignIn();
    await Promise.all([first, second, mod.completeGoogleSignIn()]);

    expect(first).toBe(second);
    expect(exchangeGoogleCode).toHaveBeenCalledTimes(1);
  });

  it("captures callback params at boot, strips them from the URL and starts once", async () => {
    const mod = await loadModule();
    const handle = await mod.createGoogleChallenge({ username: null, returnPath: null });
    window.history.replaceState(null, "", `/google-callback?code=c10&flow=${handle}`);

    mod.captureGoogleCallbackParams();
    expect(window.location.search).toBe("");
    const result = await mod.completeGoogleSignIn();

    expect(result.ok).toBe(true);
    expect(exchangeGoogleCode).toHaveBeenCalledTimes(1);
    expect(exchangeGoogleCode.mock.calls[0][0]).toBe("c10");
  });
});

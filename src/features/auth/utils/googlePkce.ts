import { isHttpError } from "@/core/api/http";
import { exchangeGoogleCode, type TokenPair } from "@/features/auth/services/sessionApi";
import type { SignInFailureKind } from "@/features/auth/store/authStore";

const PENDING_KEY = "upfler-google-pending";
const PENDING_TTL_MS = 10 * 60 * 1000;
const MAX_PENDING = 5;
const HANDLE_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
const VERIFIER_LENGTH = 64;
const CALLBACK_PATH = "/google-callback";

interface PendingGoogleSignIn {
  verifier: string;
  username: string | null;
  returnPath: string | null;
  createdAt: number;
}

type PendingMap = Record<string, PendingGoogleSignIn>;

export type GoogleSignInResult =
  | { ok: true; tokens: TokenPair; returnPath: string | null }
  | { ok: false; kind: SignInFailureKind; reason: string; detail?: string };

let callbackParams: URLSearchParams | null = null;
let completion: Promise<GoogleSignInResult> | null = null;

function generateVerifier(): string {
  const bytes = new Uint8Array(VERIFIER_LENGTH);
  const limit = 256 - (256 % VERIFIER_CHARSET.length);
  let result = "";
  while (result.length < VERIFIER_LENGTH) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < limit && result.length < VERIFIER_LENGTH) {
        result += VERIFIER_CHARSET[byte % VERIFIER_CHARSET.length];
      }
    }
  }
  return result;
}

function base64Url(buffer: ArrayBuffer): string {
  let binary = "";
  for (const byte of new Uint8Array(buffer)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function safeReturnPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }
  return value;
}

function isPending(value: unknown): value is PendingGoogleSignIn {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.verifier === "string" &&
    entry.verifier.length === VERIFIER_LENGTH &&
    typeof entry.createdAt === "number" &&
    (entry.username === null || typeof entry.username === "string") &&
    (entry.returnPath === null || typeof entry.returnPath === "string")
  );
}

function readPending(now = Date.now()): PendingMap {
  let parsed: unknown;
  try {
    parsed = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "{}");
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== "object") return {};
  const pending: PendingMap = {};
  for (const [handle, entry] of Object.entries(parsed)) {
    if (
      HANDLE_PATTERN.test(handle) &&
      isPending(entry) &&
      now - entry.createdAt < PENDING_TTL_MS &&
      entry.createdAt <= now + PENDING_TTL_MS
    ) {
      pending[handle] = entry;
    }
  }
  return pending;
}

function writePending(pending: PendingMap) {
  const kept = Object.entries(pending)
    .sort(([, a], [, b]) => a.createdAt - b.createdAt)
    .slice(-MAX_PENDING);
  if (kept.length === 0) {
    localStorage.removeItem(PENDING_KEY);
  } else {
    localStorage.setItem(PENDING_KEY, JSON.stringify(Object.fromEntries(kept)));
  }
}

function removePending(handle: string) {
  try {
    const pending = readPending();
    delete pending[handle];
    writePending(pending);
  } catch {
    return;
  }
}

export async function createGoogleChallenge(options: {
  username: string | null;
  returnPath: string | null;
}): Promise<string> {
  const verifier = generateVerifier();
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  const handle = base64Url(digest);
  const pending = readPending();
  pending[handle] = {
    verifier,
    username: options.username,
    returnPath: safeReturnPath(options.returnPath),
    createdAt: Date.now(),
  };
  writePending(pending);
  return handle;
}

function failure(
  kind: SignInFailureKind,
  reason: string,
  detail?: string,
): GoogleSignInResult {
  return { ok: false, kind, reason, detail };
}

function exchangeFailure(err: unknown): GoogleSignInResult {
  if (!isHttpError(err)) return failure("failed", "exchange_error");
  const status = err.response?.status;
  if (status === 409) {
    const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail;
    return failure("exists", "exchange_409", typeof detail === "string" ? detail : undefined);
  }
  if (status === 429) return failure("rateLimited", "exchange_429");
  if (status === 400 || status === 401 || status === 410) {
    return failure("expired", `exchange_${status}`);
  }
  if (!err.response) {
    return failure(navigator.onLine ? "failed" : "offline", "exchange_network");
  }
  return failure("failed", `exchange_${status ?? "unknown"}`);
}

async function redeem(params: URLSearchParams): Promise<GoogleSignInResult> {
  const code = params.get("code");
  const error = params.get("error");
  const flow = params.get("flow");
  const stored = readPending();
  const onlyHandle = Object.keys(stored).length === 1 ? Object.keys(stored)[0] : null;
  const handle = flow === null ? onlyHandle : HANDLE_PATTERN.test(flow) ? flow : null;

  if (!code) {
    if (handle) removePending(handle);
    return failure(
      error === "access_denied" ? "cancelled" : "failed",
      error ?? "missing_code",
    );
  }
  if (!handle) return failure("expired", "missing_flow");
  const pending = stored[handle];
  if (!pending) return failure("expired", "missing_verifier");

  try {
    const tokens = await exchangeGoogleCode(code, pending.verifier, pending.username);
    return { ok: true, tokens, returnPath: safeReturnPath(pending.returnPath) };
  } catch (err) {
    return exchangeFailure(err);
  } finally {
    removePending(handle);
  }
}

export function captureGoogleCallbackParams() {
  if (window.location.pathname !== CALLBACK_PATH) return;
  callbackParams = new URLSearchParams(window.location.search);
  window.history.replaceState(window.history.state, "", CALLBACK_PATH);
  void completeGoogleSignIn();
}

function takeGoogleCallbackParams(): URLSearchParams {
  const params = callbackParams ?? new URLSearchParams(window.location.search);
  callbackParams = null;
  if (window.location.pathname === CALLBACK_PATH && window.location.search) {
    window.history.replaceState(window.history.state, "", CALLBACK_PATH);
  }
  return params;
}

export function completeGoogleSignIn(): Promise<GoogleSignInResult> {
  completion ??= redeem(takeGoogleCallbackParams());
  return completion;
}

export function finishGoogleSignIn() {
  completion = null;
}

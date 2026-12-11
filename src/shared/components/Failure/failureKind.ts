import { isHttpError } from "@/core/api/http";
import { RATE_LIMIT_MESSAGE } from "@/core/api/errors";

export type FailureKind =
  | "notFound"
  | "server"
  | "offline"
  | "rateLimited"
  | "crash"
  | "update";

const CHUNK_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /loading (css )?chunk [\w-]+ failed/i,
  /unable to preload css/i,
];

const MISSING_STATUSES = new Set([403, 404, 410, 422]);

function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function isChunkLoadError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const { name, message } = err as { name?: unknown; message?: unknown };
  if (name === "ChunkLoadError") return true;
  return typeof message === "string" && CHUNK_PATTERNS.some((p) => p.test(message));
}

export function isMissingError(err: unknown): boolean {
  return isHttpError(err) && MISSING_STATUSES.has(err.response?.status ?? 0);
}

export function failureKindFromError(err: unknown): FailureKind {
  if (isChunkLoadError(err)) return "update";
  if (typeof err === "string") {
    if (err === RATE_LIMIT_MESSAGE) return "rateLimited";
    return isOffline() ? "offline" : "server";
  }
  if (isHttpError(err)) {
    const status = err.response?.status;
    if (status === 404 || status === 410) return "notFound";
    if (status === 429) return "rateLimited";
    if (!err.response && isOffline()) return "offline";
    return "server";
  }
  return isOffline() ? "offline" : "server";
}

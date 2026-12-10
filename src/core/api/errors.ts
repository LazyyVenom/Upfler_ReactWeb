import { isHttpError } from "@/core/api/http";

export const RATE_LIMIT_MESSAGE = "Too many attempts, try again shortly";
const REAUTH_DETAIL = "Please sign in again";

export function isReauthRequired(err: unknown): boolean {
  return (
    isHttpError(err) &&
    err.response?.status === 403 &&
    (err.response.data as { detail?: unknown } | undefined)?.detail === REAUTH_DETAIL
  );
}

export function getApiError(err: unknown, fallback: string): string {
  if (isHttpError(err)) {
    if (err.response?.status === 429) return RATE_LIMIT_MESSAGE;
    const detail = (err.response?.data as { detail?: unknown } | undefined)
      ?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: string; loc?: unknown[] };
      const field = first.loc?.[first.loc.length - 1];
      if (typeof first.msg === "string") {
        return typeof field === "string" ? `${field}: ${first.msg}` : first.msg;
      }
    }
  }
  return fallback;
}

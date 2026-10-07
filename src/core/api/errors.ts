import axios from "axios";

export function getApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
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

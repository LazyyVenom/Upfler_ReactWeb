import axios from "axios";

export function getApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const detail = (err.response?.data as { detail?: string } | undefined)
      ?.detail;
    if (typeof detail === "string") return detail;
  }
  return fallback;
}

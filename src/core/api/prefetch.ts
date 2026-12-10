import type { AxiosRequestConfig, AxiosResponse } from "axios";
import api from "@/core/api/client";
import { registerUserScopedReset } from "@/core/session/userScope";

type Params = Record<string, string | number | boolean | undefined>;

interface Entry {
  promise: Promise<AxiosResponse>;
  at: number;
}

const MAX_AGE_MS = 30_000;
const entries = new Map<string, Entry>();

function keyOf(url: string, params?: Params): string {
  if (!params) return url;
  const query = Object.keys(params)
    .filter((k) => params[k] !== undefined)
    .sort()
    .map((k) => `${k}=${String(params[k])}`)
    .join("&");
  return query ? `${url}?${query}` : url;
}

export function prefetch(url: string, params?: Params): void {
  const key = keyOf(url, params);
  const existing = entries.get(key);
  if (existing && performance.now() - existing.at < MAX_AGE_MS) return;
  const promise = api.get(url, { params });
  promise.catch(() => undefined);
  entries.set(key, { promise, at: performance.now() });
}

export function getWithPrefetch<T>(
  url: string,
  config?: AxiosRequestConfig & { params?: Params },
): Promise<AxiosResponse<T>> {
  const key = keyOf(url, config?.params);
  const entry = entries.get(key);
  if (entry) {
    entries.delete(key);
    if (performance.now() - entry.at < MAX_AGE_MS) {
      return entry.promise as Promise<AxiosResponse<T>>;
    }
  }
  return api.get<T>(url, config);
}

registerUserScopedReset(() => entries.clear());

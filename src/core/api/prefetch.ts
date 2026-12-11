import api, { type HttpResponse, type RequestConfig } from "@/core/api/client";
import { registerUserScopedReset } from "@/core/session/userScope";

type Params = Record<string, string | number | boolean | undefined>;

interface Entry {
  promise: Promise<HttpResponse>;
  at: number;
  controller: AbortController;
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
  const controller = new AbortController();
  const promise = api.get(url, { params, signal: controller.signal });
  promise.catch(() => undefined);
  entries.set(key, { promise, at: performance.now(), controller });
}

export function cancelPrefetch(url: string, params?: Params): void {
  const key = keyOf(url, params);
  const entry = entries.get(key);
  if (!entry) return;
  entries.delete(key);
  entry.controller.abort();
}

export function getWithPrefetch<T>(
  url: string,
  config?: Omit<RequestConfig, "url" | "method" | "baseURL"> & { params?: Params },
): Promise<HttpResponse<T>> {
  const key = keyOf(url, config?.params);
  const entry = entries.get(key);
  if (entry) {
    entries.delete(key);
    if (performance.now() - entry.at < MAX_AGE_MS) {
      return entry.promise as Promise<HttpResponse<T>>;
    }
  }
  return api.get<T>(url, config);
}

registerUserScopedReset(() => entries.clear());

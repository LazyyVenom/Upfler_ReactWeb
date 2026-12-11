import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";
import { needsProactiveRefresh, noteTokenIssued } from "@/core/api/tokenClock";
import { reportError } from "@/lib/analytics";
import { RATE_LIMIT_MESSAGE } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import { discardAfterMutation } from "@/core/cache/dataCache";
import {
  CanceledError,
  isCancel,
  isHttpError,
  send,
  type HttpResponse,
  type RequestConfig,
} from "@/core/api/http";

export { endpoints };
export type { HttpResponse, RequestConfig };

interface AuthHandlers {
  onRefresh: (accessToken: string) => void;
  onFailure: () => void;
}

let authHandlers: AuthHandlers | null = null;

export function setAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
}

type EpochRequest = RequestConfig & {
  _retry?: boolean;
  _authEpoch?: number;
  _sentToken?: string | null;
};

const REFRESH_LOCK = "upfler-token-refresh";

let authEpoch = 0;
let refreshPromise: Promise<string> | null = null;

export function resetAuthState() {
  authEpoch += 1;
  refreshPromise = null;
}

const READ_METHODS = new Set(["get", "head", "options"]);

function isMutation(config: EpochRequest | undefined): boolean {
  const method = config?.method?.toLowerCase() ?? "get";
  return !READ_METHODS.has(method) && !config?.url?.startsWith("/auth/");
}

const isStale = (config: EpochRequest | undefined) =>
  config?._authEpoch !== undefined && config._authEpoch !== authEpoch;

const signedOut = () => new CanceledError("Signed out");

async function usableToken(url: string | undefined): Promise<string | null> {
  const token = localStorage.getItem("access_token");
  if (
    !token ||
    url?.startsWith("/auth/") ||
    !localStorage.getItem("refresh_token") ||
    !needsProactiveRefresh(token)
  ) {
    return token;
  }
  try {
    return await refreshAccessToken(token);
  } catch (err) {
    if (isCancel(err)) throw err;
    return localStorage.getItem("access_token");
  }
}

async function prepare(config: EpochRequest): Promise<EpochRequest> {
  if (config._authEpoch === undefined) {
    config._authEpoch = authEpoch;
  }
  const token = await usableToken(config.url);
  config._sentToken = token;
  const headers = { ...config.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  config.headers = headers;
  return config;
}

const endpointPaths = Object.values(endpoints).sort((a, b) => b.length - a.length);

function endpointPattern(url: string | undefined): string | null {
  if (!url) return null;
  const path = url.split("?")[0];
  const match = endpointPaths.find((e) => path === e || path.startsWith(`${e}/`));
  if (!match) return null;
  return path === match ? match : `${match}/*`;
}

function reportApiError(error: unknown) {
  if (isCancel(error)) return;
  if (!isHttpError(error)) {
    reportError(error, { source: "api" });
    return;
  }
  const status = error.response?.status;
  if (status !== undefined && status < 500) return;
  reportError(error, {
    source: "api",
    status: status ?? null,
    method: error.config?.method?.toUpperCase() ?? null,
    endpoint: endpointPattern(error.config?.url),
    code: error.code ?? null,
  });
}

async function withRefreshLock(task: () => Promise<string>): Promise<string> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks) return task();
  return await locks.request(REFRESH_LOCK, task);
}

function endSession(epoch: number) {
  if (epoch !== authEpoch) return;
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  authHandlers?.onFailure();
}

const isRejectedRefresh = (status: number | undefined) =>
  status === 400 || status === 401 || status === 403 || status === 422;

async function rotateTokens(sentToken: string | null, epoch: number): Promise<string> {
  if (epoch !== authEpoch) throw signedOut();
  const current = localStorage.getItem("access_token");
  if (current && current !== sentToken) return current;
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) {
    endSession(epoch);
    throw signedOut();
  }
  try {
    const { data } = await send<{ access_token: string; refresh_token: string }>({
      url: env.apiBaseUrl + endpoints.refresh,
      method: "post",
      data: { refresh_token: refreshToken },
    });
    if (epoch !== authEpoch) throw signedOut();
    localStorage.setItem("refresh_token", data.refresh_token);
    localStorage.setItem("access_token", data.access_token);
    noteTokenIssued(data.access_token);
    authHandlers?.onRefresh(data.access_token);
    return data.access_token;
  } catch (err) {
    if (isCancel(err)) throw err;
    const status = isHttpError(err) ? err.response?.status : undefined;
    if (isRejectedRefresh(status)) {
      endSession(epoch);
      throw signedOut();
    }
    throw err;
  }
}

function refreshAccessToken(sentToken: string | null): Promise<string> {
  if (!refreshPromise) {
    const epoch = authEpoch;
    const pending = withRefreshLock(() => rotateTokens(sentToken, epoch)).finally(() => {
      if (refreshPromise === pending) refreshPromise = null;
    });
    refreshPromise = pending;
  }
  return refreshPromise;
}

async function handleResponseError<T>(error: unknown): Promise<HttpResponse<T>> {
  if (!isHttpError(error) || !error.config) {
    return Promise.reject(error);
  }

  const originalRequest = error.config as EpochRequest;
  if (isStale(originalRequest)) {
    return Promise.reject(signedOut());
  }
  if (error.response?.status === 429) {
    useToastStore.getState().push({ text: RATE_LIMIT_MESSAGE });
    return Promise.reject(error);
  }
  if (
    error.response?.status !== 401 ||
    originalRequest._retry ||
    originalRequest.url?.startsWith("/auth/")
  ) {
    return Promise.reject(error);
  }

  if (!originalRequest._sentToken && !localStorage.getItem("refresh_token")) {
    return Promise.reject(error);
  }

  await refreshAccessToken(originalRequest._sentToken ?? null);
  if (isStale(originalRequest)) {
    return Promise.reject(signedOut());
  }
  originalRequest._retry = true;
  return dispatch<T>(originalRequest);
}

async function dispatch<T>(config: EpochRequest): Promise<HttpResponse<T>> {
  let response: HttpResponse<T>;
  try {
    response = await send<T>(await prepare(config));
  } catch (error) {
    try {
      return await handleResponseError<T>(error);
    } catch (rejection) {
      reportApiError(rejection);
      throw rejection;
    }
  }
  if (isStale(config)) throw new CanceledError("Signed out", config);
  if (isMutation(config)) discardAfterMutation();
  return response;
}

type Options = Omit<RequestConfig, "url" | "method" | "baseURL">;

function request<T>(method: string, url: string, options?: Options, data?: unknown): Promise<HttpResponse<T>> {
  const config: EpochRequest = { ...options, url, method, baseURL: env.apiBaseUrl };
  if (data !== undefined) config.data = data;
  return dispatch<T>(config);
}

const api = {
  get: <T = unknown>(url: string, options?: Options) => request<T>("get", url, options),
  delete: <T = unknown>(url: string, options?: Options) => request<T>("delete", url, options),
  post: <T = unknown>(url: string, data?: unknown, options?: Options) => request<T>("post", url, options, data),
  put: <T = unknown>(url: string, data?: unknown, options?: Options) => request<T>("put", url, options, data),
  patch: <T = unknown>(url: string, data?: unknown, options?: Options) => request<T>("patch", url, options, data),
};

export function getAuthRedirectUrl(endpoint: string) {
  return `${env.authRedirectBaseUrl}${endpoint}`;
}

export default api;

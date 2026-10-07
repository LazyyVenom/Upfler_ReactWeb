import axios, { type InternalAxiosRequestConfig } from "axios";
import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";

export { endpoints };

const api = axios.create({
  baseURL: env.apiBaseUrl,
});

export interface AuthHandlers {
  onRefresh: (accessToken: string, refreshToken: string) => void;
  onFailure: () => void;
}

let authHandlers: AuthHandlers | null = null;

/**
 * Registered once from App.tsx. Keeps this module free of store imports, which
 * would otherwise form the cycle api -> authStore -> tasksStore -> api.
 */
export function setAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
}

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token);
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetriableRequest;
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.startsWith("/auth/")
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = localStorage.getItem("refresh_token");
    try {
      const { data } = await axios.post(env.apiBaseUrl + endpoints.refresh, {
        refresh_token: refreshToken,
      });
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      api.defaults.headers.common["Authorization"] =
        `Bearer ${data.access_token}`;
      authHandlers?.onRefresh(data.access_token, data.refresh_token);
      processQueue(null, data.access_token);
      return api(originalRequest);
    } catch (err) {
      processQueue(err, null);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      authHandlers?.onFailure();
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  },
);

export function getApiUrl(endpoint: string) {
  return `${env.apiBaseUrl}${endpoint}`;
}

export default api;

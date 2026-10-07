import axios, { type InternalAxiosRequestConfig } from "axios";
import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";

export { endpoints };

const api = axios.create({
  baseURL: env.apiBaseUrl,
});

interface AuthHandlers {
  onRefresh: (accessToken: string) => void;
  onFailure: () => void;
}

let authHandlers: AuthHandlers | null = null;

export function setAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
}

type EpochRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _authEpoch?: number;
};

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let authEpoch = 0;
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

export function resetAuthState() {
  authEpoch += 1;
  isRefreshing = false;
  processQueue(new axios.CanceledError("Signed out"), null);
}

const isStale = (config: EpochRequest | undefined) =>
  config?._authEpoch !== undefined && config._authEpoch !== authEpoch;

api.interceptors.request.use(
  (config: EpochRequest) => {
    if (config._authEpoch === undefined) {
      config._authEpoch = authEpoch;
    }
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => {
    if (isStale(response.config as EpochRequest)) {
      return Promise.reject(new axios.CanceledError("Signed out"));
    }
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as EpochRequest;
    if (isStale(originalRequest)) {
      return Promise.reject(new axios.CanceledError("Signed out"));
    }
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.startsWith("/auth/")
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      if (localStorage.getItem("access_token")) {
        localStorage.removeItem("access_token");
        authHandlers?.onFailure();
        return Promise.reject(new axios.CanceledError("Signed out"));
      }
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => {
        originalRequest._retry = true;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;
    const epoch = authEpoch;

    try {
      const { data } = await axios.post(env.apiBaseUrl + endpoints.refresh, {
        refresh_token: refreshToken,
      });
      if (epoch !== authEpoch) {
        return Promise.reject(new axios.CanceledError("Signed out"));
      }
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      authHandlers?.onRefresh(data.access_token);
      isRefreshing = false;
      processQueue(null, data.access_token);
      return api(originalRequest);
    } catch (err) {
      if (epoch !== authEpoch) {
        return Promise.reject(new axios.CanceledError("Signed out"));
      }
      isRefreshing = false;
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status !== undefined && status >= 400 && status < 500) {
        const cancelled = new axios.CanceledError("Signed out");
        processQueue(cancelled, null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        authHandlers?.onFailure();
        return Promise.reject(cancelled);
      }
      processQueue(err, null);
      return Promise.reject(err);
    }
  },
);

export function getApiUrl(endpoint: string) {
  return `${env.apiBaseUrl}${endpoint}`;
}

export default api;

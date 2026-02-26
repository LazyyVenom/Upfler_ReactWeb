import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000";

export const endpoints = {
  google_auth: "/auth/google",
  refresh: "/auth/refresh-token",
  login: "/auth/login",
  register: "/auth/register",
  users: "/users",
  me: "/users/me",
  habits: "/habits",
  habits_templates: "/habits/templates",
  habits_templates_me: "/habits/templates/me",
  user_habits: "/habits/users",
  user_habits_me: "/habits/users/me",
  mine_xp: "/xp/me",
  tasks: "/tasks",
  tasks_me: "/tasks/me",
  tasks_complete: "/tasks/complete",
  tasks_uncomplete: "/tasks/uncomplete",
  goals: "/goals",
  goals_me: "/goals/me",
};

const api = axios.create({
  baseURL: BASE_URL,
});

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

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refresh_token");
      try {
        const { data } = await axios.post(BASE_URL + endpoints.refresh, {
          refresh_token: refreshToken,
        });
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);
        api.defaults.headers.common["Authorization"] =
          "Bearer " + data.access_token;
        processQueue(null, data.access_token);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export function getApiUrl(endpoint: string) {
  return `${BASE_URL}${endpoint}`;
}

export default api;

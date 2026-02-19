import { create } from "zustand";
import api, { endpoints } from "../services/api";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
}

interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  password: string;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: localStorage.getItem("access_token"),
  refreshToken: localStorage.getItem("refresh_token"),
  loading: false,
  error: null,

  login: async (identifier, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.login || "/auth/login", {
        identifier,
        password,
      });
      set({
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        loading: false,
        error: null,
      });
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Login failed",
        loading: false,
      });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.register || "/auth/register", data);
      set({
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        loading: false,
        error: null,
      });
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Registration failed",
        loading: false,
      });
    }
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    set({ accessToken: null, refreshToken: null });
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },
  setRefreshToken: (token: string) => {
    set({ refreshToken: token });
  },
}));

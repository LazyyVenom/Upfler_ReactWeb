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
  clearError: () => void;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
}

interface RegisterData {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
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
      const res = await api.post(endpoints.login, {
        identifier,
        password,
      });
      set({
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        error: null,
      });
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Login failed",
      });
    } finally {
      set({ loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.register, data);
      set({
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        error: null,
      });
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("refresh_token", res.data.refresh_token);
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Registration failed",
      });
    } finally {
      set({
        loading: false,
      });
    }
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    set({ accessToken: null, refreshToken: null, error: null });
  },

  clearError: () => set({ error: null }),

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },
  setRefreshToken: (token: string) => {
    set({ refreshToken: token });
  },
}));

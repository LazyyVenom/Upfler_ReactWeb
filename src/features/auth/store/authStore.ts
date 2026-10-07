import { create } from "zustand";
import api, { endpoints, resetAuthState } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { useAccentStore } from "@/shared/store/accentStore";
import { resetUserScopedState } from "@/core/session/userScope";

interface AuthState {
  accessToken: string | null;
  loading: boolean;
  error: string | null;
  notice: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  setAccessToken: (token: string) => void;
  applyTokens: (accessToken: string, refreshToken: string) => void;
  expireSession: (message: string) => void;
  syncFromStorage: () => void;
}

interface RegisterData {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
}

function clearDeviceUserState() {
  useAccentStore.getState().resetAccent();
}

function tokenUserId(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const id = (JSON.parse(json) as { id?: unknown }).id;
    return typeof id === "string" ? id : null;
  } catch {
    return null;
  }
}

function storeTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: localStorage.getItem("access_token"),
  loading: false,
  error: null,
  notice: null,

  login: async (identifier, password) => {
    set({ loading: true, error: null, notice: null });
    try {
      const res = await api.post(endpoints.login, {
        identifier,
        password,
      });
      storeTokens(res.data.access_token, res.data.refresh_token);
      set({ accessToken: res.data.access_token, error: null });
    } catch (err) {
      set({
        error: getApiError(err, "Login failed"),
      });
    } finally {
      set({ loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.register, data);
      storeTokens(res.data.access_token, res.data.refresh_token);
      set({ accessToken: res.data.access_token, error: null });
    } catch (err) {
      set({
        error: getApiError(err, "Registration failed"),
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
    resetAuthState();
    set({ accessToken: null, error: null, notice: null });
    resetUserScopedState();
    clearDeviceUserState();
  },

  clearError: () => set({ error: null }),

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  applyTokens: (accessToken, refreshToken) => {
    storeTokens(accessToken, refreshToken);
    set({ accessToken, error: null });
  },

  expireSession: (message) => {
    get().logout();
    set({ notice: message });
  },

  syncFromStorage: () => {
    const stored = localStorage.getItem("access_token");
    const current = get().accessToken;
    if (stored === current) return;
    const sameUser =
      stored !== null &&
      current !== null &&
      tokenUserId(stored) !== null &&
      tokenUserId(stored) === tokenUserId(current);
    if (!sameUser) {
      resetAuthState();
      resetUserScopedState();
      clearDeviceUserState();
    }
    set({ accessToken: stored, error: null });
  },
}));

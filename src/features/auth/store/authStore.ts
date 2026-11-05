import { create } from "zustand";
import { resetAuthState } from "@/core/api/client";
import { useAccentStore } from "@/shared/store/accentStore";
import { resetAnalytics } from "@/lib/analytics";
import { resetUserScopedState } from "@/core/session/userScope";

interface AuthState {
  accessToken: string | null;
  notice: string | null;
  logout: () => void;
  setAccessToken: (token: string) => void;
  applyTokens: (accessToken: string, refreshToken: string) => void;
  expireSession: (message: string) => void;
  syncFromStorage: () => void;
}

function clearDeviceUserState() {
  useAccentStore.getState().resetAccent();
}

export function tokenUserId(token: string | null): string | null {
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
  notice: null,

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    resetAuthState();
    set({ accessToken: null, notice: null });
    resetUserScopedState();
    clearDeviceUserState();
    resetAnalytics();
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  applyTokens: (accessToken, refreshToken) => {
    storeTokens(accessToken, refreshToken);
    set({ accessToken });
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
    set({ accessToken: stored });
  },
}));

import { create } from "zustand";
import { resetAuthState } from "@/core/api/client";
import { noteTokenIssued } from "@/core/api/tokenClock";
import { useAccentStore } from "@/shared/store/accentStore";
import { resetUserScopedState } from "@/core/session/userScope";
import { revokeSession } from "@/features/auth/services/sessionApi";

export type SignInFailureKind =
  | "cancelled"
  | "expired"
  | "exists"
  | "rateLimited"
  | "offline"
  | "failed";

export interface SignInFailure {
  kind: SignInFailureKind;
  detail?: string;
}

interface AuthState {
  accessToken: string | null;
  notice: string | null;
  signInFailure: SignInFailure | null;
  setSignInFailure: (failure: SignInFailure | null) => void;
  logout: () => void;
  setNotice: (message: string | null) => void;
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
    const sub = (JSON.parse(json) as { sub?: unknown }).sub;
    return typeof sub === "string" ? sub : null;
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
  signInFailure: null,

  setSignInFailure: (failure) => {
    set({ signInFailure: failure });
  },

  logout: () => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) revokeSession(refreshToken);
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    resetAuthState();
    set({ accessToken: null, notice: null });
    resetUserScopedState();
    clearDeviceUserState();
  },

  setNotice: (message) => {
    set({ notice: message });
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  applyTokens: (accessToken, refreshToken) => {
    storeTokens(accessToken, refreshToken);
    noteTokenIssued(accessToken);
    set({ accessToken, notice: null, signInFailure: null });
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

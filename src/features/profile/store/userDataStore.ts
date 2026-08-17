import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { useAccentStore } from "@/shared/store/accentStore";

interface UserData {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  avatar_url: string | null;
  country_code: string | null;
  xp_points: number;
  accent_color: string | null;
}

interface UserDataState extends UserData {
  loading: boolean;
  error: string | null;
  fetchUserData: () => Promise<void>;
  clearUserData: () => void;
  setAvatarUrl: (url: string) => void;
}

const emptyUser: UserData = {
  email: "",
  username: "",
  first_name: "",
  last_name: "",
  bio: null,
  avatar_url: null,
  country_code: null,
  xp_points: 0,
  accent_color: null,
};

export const useUserDataStore = create<UserDataState>((set) => ({
  ...emptyUser,
  loading: false,
  error: null,

  fetchUserData: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.me);
      const data: UserData = res.data;
      set({
        email: data.email,
        username: data.username,
        first_name: data.first_name,
        last_name: data.last_name,
        bio: data.bio ?? null,
        avatar_url: data.avatar_url ?? null,
        country_code: data.country_code ?? null,
        xp_points: data.xp_points,
        accent_color: data.accent_color ?? null,
        loading: false,
      });
      useAccentStore.getState().hydrateAccent(data.accent_color);
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load user data"),
        loading: false,
      });
    }
  },

  clearUserData: () => set({ ...emptyUser, loading: false, error: null }),
  setAvatarUrl: (url: string) => set({ avatar_url: url }),
}));

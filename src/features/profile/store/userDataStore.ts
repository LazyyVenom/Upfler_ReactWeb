import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { useAccentStore } from "@/shared/store/accentStore";
import { useThemeStore } from "@/shared/store/themeStore";
import { browserTimeZone } from "@/shared/utils/date";
import { inferCountryCode } from "@/shared/utils/timezoneCountry";
import {
  patchMe,
  type SocialProfileResponse,
  type UserPatch,
  type UserResponse,
} from "@/features/profile/services/accountApi";
import { registerUserScopedReset } from "@/core/session/userScope";

interface UserData {
  email: string;
  username: string;
  first_name: string;
  last_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  country_code: string | null;
  xp_points: number;
  accent_color: string | null;
  theme: string | null;
  timezone: string;
  has_password: boolean;
  social_profiles: SocialProfileResponse[];
}

interface UserDataState extends UserData {
  loading: boolean;
  error: string | null;
  fetchUserData: () => Promise<void>;
  updateProfile: (patch: UserPatch) => Promise<void>;
  setSocialProfiles: (items: SocialProfileResponse[]) => void;
  clearUserData: () => void;
  setAvatarUrl: (url: string) => void;
}

const emptyUser: UserData = {
  email: "",
  username: "",
  first_name: "",
  last_name: null,
  bio: null,
  avatar_url: null,
  country_code: null,
  xp_points: 0,
  accent_color: null,
  theme: null,
  timezone: "",
  has_password: false,
  social_profiles: [],
};

function fromResponse(data: UserResponse): UserData {
  return {
    email: data.email,
    username: data.username,
    first_name: data.first_name,
    last_name: data.last_name ?? null,
    bio: data.bio ?? null,
    avatar_url: data.avatar_url ?? null,
    country_code: data.country_code ?? null,
    xp_points: data.xp_points,
    accent_color: data.accent_color ?? null,
    theme: data.theme ?? null,
    timezone: data.timezone,
    has_password: data.has_password ?? false,
    social_profiles: data.social_profiles ?? [],
  };
}

const COUNTRY_UNSET_KEY = "upfler-country-unset";
let profileSyncing = false;

export const useUserDataStore = create<UserDataState>((set) => ({
  ...emptyUser,
  loading: false,
  error: null,

  fetchUserData: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<UserResponse>(endpoints.me);
      const data = res.data;
      set({ ...fromResponse(data), loading: false });
      useAccentStore.getState().hydrateAccent(data.accent_color);
      if (data.theme === "light" || data.theme === "dark") {
        useThemeStore.getState().applyThemeLocal(data.theme);
      }
      const zone = browserTimeZone();
      const isDefaultZone = !data.timezone || data.timezone === "UTC";
      const nextTimezone =
        zone && isDefaultZone && data.timezone !== zone ? zone : undefined;
      const canAutoCountry =
        !data.country_code && !localStorage.getItem(COUNTRY_UNSET_KEY);
      const nextCountry = canAutoCountry
        ? (inferCountryCode(zone) ?? undefined)
        : undefined;
      if ((nextTimezone || nextCountry) && !profileSyncing) {
        profileSyncing = true;
        patchMe({
          ...(nextTimezone && { timezone: nextTimezone }),
          ...(nextCountry && { country_code: nextCountry }),
        })
          .then((updated) =>
            set({
              timezone: updated.timezone,
              country_code: updated.country_code ?? null,
            }),
          )
          .catch(() => undefined)
          .finally(() => {
            profileSyncing = false;
          });
      }
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load user data"),
        loading: false,
      });
    }
  },

  updateProfile: async (patch) => {
    const updated = await patchMe(patch);
    if ("country_code" in patch) {
      if (patch.country_code === null) {
        localStorage.setItem(COUNTRY_UNSET_KEY, "1");
      } else if (patch.country_code) {
        localStorage.removeItem(COUNTRY_UNSET_KEY);
      }
    }
    set(fromResponse(updated));
  },

  setSocialProfiles: (items) => set({ social_profiles: items }),

  clearUserData: () => {
    localStorage.removeItem(COUNTRY_UNSET_KEY);
    set({ ...emptyUser, loading: false, error: null });
  },
  setAvatarUrl: (url: string) => set({ avatar_url: url }),
}));

registerUserScopedReset(() => useUserDataStore.getState().clearUserData());

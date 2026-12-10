import { create } from "zustand";
import { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { createFreshness } from "@/core/api/freshness";
import { getApiError } from "@/core/api/errors";
import { useAccentStore } from "@/shared/store/accentStore";
import { useThemeStore } from "@/shared/store/themeStore";
import { browserTimeZone } from "@/shared/utils/date";
import {
  patchMe,
  type SocialProfileResponse,
  type UserPatch,
  type UserResponse,
} from "@/features/profile/services/accountApi";
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectObject, persistStore } from "@/core/cache/dataCache";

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
  ensureUserData: () => Promise<void>;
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

function fromUserState(state: UserData): UserData {
  return Object.fromEntries(
    Object.keys(emptyUser).map((key) => [key, state[key as keyof UserData]]),
  ) as unknown as UserData;
}

const COUNTRY_UNSET_KEY = "upfler-country-unset";
let profileSyncing = false;
let fetchSeq = 0;
const freshness = createFreshness(5 * 60_000);

export const useUserDataStore = create<UserDataState>((set, get) => ({
  ...emptyUser,
  loading: false,
  error: null,

  ensureUserData: () => freshness.ensure(() => get().fetchUserData()),

  fetchUserData: async () => {
    const seq = ++fetchSeq;
    set({ loading: true, error: null });
    try {
      const res = await getWithPrefetch<UserResponse>(endpoints.me);
      if (seq !== fetchSeq) return;
      const data = res.data;
      set({ ...fromResponse(data), loading: false });
      freshness.markFresh();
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
      if ((nextTimezone || canAutoCountry) && !profileSyncing) {
        profileSyncing = true;
        const inferCountry = canAutoCountry
          ? import("@/shared/utils/timezoneCountry").then(
              ({ inferCountryCode }) => inferCountryCode(zone) ?? undefined,
            )
          : Promise.resolve(undefined);
        inferCountry
          .then((nextCountry) => {
            if (!nextTimezone && !nextCountry) return;
            return patchMe({
              ...(nextTimezone && { timezone: nextTimezone }),
              ...(nextCountry && { country_code: nextCountry }),
            }).then((updated) =>
              set({
                timezone: updated.timezone,
                country_code: updated.country_code ?? null,
              }),
            );
          })
          .catch(() => undefined)
          .finally(() => {
            profileSyncing = false;
          });
      }
    } catch (err) {
      if (seq !== fetchSeq) return;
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
    fetchSeq++;
    freshness.invalidate();
    localStorage.removeItem(COUNTRY_UNSET_KEY);
    set({ ...emptyUser, loading: false, error: null });
  },
  setAvatarUrl: (url: string) => set({ avatar_url: url }),
}));

registerUserScopedReset(() => useUserDataStore.getState().clearUserData());

persistStore(useUserDataStore, {
  name: "users-me",
  deps: (s) => Object.keys(emptyUser).map((key) => s[key as keyof UserData]),
  pick: (s) => (s.username ? fromUserState(s) : undefined),
  apply: (data) => ({ ...emptyUser, ...expectObject(data) }),
});

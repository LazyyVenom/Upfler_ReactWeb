import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";

export type AccentId =
  | "zinc"
  | "indigo"
  | "violet"
  | "blue"
  | "cyan"
  | "emerald"
  | "amber"
  | "rose";
export type ThemeMode = "light" | "dark" | "system";
export type SocialPlatform = "GITHUB" | "TWITTER" | "LINKEDIN" | "WEBSITE";

export interface SocialProfileItem {
  platform: SocialPlatform;
  url: string;
}

export interface SocialProfileResponse {
  platform: string;
  url: string;
}

export interface UserResponse {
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

export interface UserPatch {
  email?: string;
  username?: string;
  first_name?: string;
  last_name?: string | null;
  bio?: string | null;
  country_code?: string | null;
  accent_color?: AccentId;
  theme?: ThemeMode;
  timezone?: string;
}

export interface PasswordChange {
  current_password?: string | null;
  new_password: string;
}

export interface AccountDelete {
  password?: string | null;
}

export function apiDetail(err: unknown, fallback: string): string {
  return getApiError(err, fallback);
}

export async function patchMe(patch: UserPatch): Promise<UserResponse> {
  const res = await api.patch<UserResponse>(endpoints.me, patch);
  return res.data;
}

export async function putSocialProfiles(
  items: SocialProfileItem[],
): Promise<SocialProfileResponse[]> {
  const res = await api.put<SocialProfileResponse[]>(
    endpoints.social_profiles_me,
    items,
  );
  return res.data;
}

export async function changePassword(body: PasswordChange): Promise<void> {
  await api.post(endpoints.password_me, body);
}

export async function deleteAccount(body: AccountDelete): Promise<void> {
  await api.delete(endpoints.me, { data: body });
}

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
type ThemeMode = "light" | "dark";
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
  current_password?: string | null;
}

interface PasswordChange {
  current_password?: string | null;
  new_password: string;
}

interface AccountDelete {
  current_password?: string | null;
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

interface PasswordChangeTokens {
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
}

export async function changePassword(
  body: PasswordChange,
): Promise<PasswordChangeTokens | null> {
  const res = await api.post<PasswordChangeTokens | "" | null>(
    endpoints.password_me,
    body,
  );
  const data = res.data;
  return data && typeof data === "object" ? data : null;
}

export async function deleteAccount(body: AccountDelete): Promise<void> {
  await api.delete(endpoints.me, { data: body });
}

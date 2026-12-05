import { track } from "@/lib/analytics";
import api, { endpoints } from "@/core/api/client";
import type {
  AvatarManifestResponse,
  PixelAvatarConfig,
  UserAvatarResponse,
} from "../types/avatar";

export async function fetchAvatarManifest(): Promise<AvatarManifestResponse> {
  const response = await api.get<AvatarManifestResponse>(
    endpoints.avatars_manifest,
  );
  return response.data;
}

export async function fetchMyAvatar(): Promise<UserAvatarResponse> {
  const response = await api.get<UserAvatarResponse>(endpoints.avatars_me);
  return response.data;
}

export async function saveMyAvatar(
  loadout: PixelAvatarConfig,
  svgData: string,
): Promise<UserAvatarResponse> {
  const response = await api.put<UserAvatarResponse>(endpoints.avatars_me, {
    loadout,
    svg_data: svgData,
  });
  track("avatar_saved");
  return response.data;
}

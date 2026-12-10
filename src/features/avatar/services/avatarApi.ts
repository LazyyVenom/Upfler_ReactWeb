import { track } from "@/lib/analytics";
import api, { endpoints } from "@/core/api/client";
import type {
  AvatarManifestResponse,
  PixelAvatarConfig,
  UserAvatarResponse,
} from "../types/avatar";

let manifest: Promise<AvatarManifestResponse> | null = null;

export function fetchAvatarManifest(): Promise<AvatarManifestResponse> {
  if (!manifest) {
    const request = api
      .get<AvatarManifestResponse>(endpoints.avatars_manifest)
      .then((response) => response.data);
    manifest = request;
    request.catch(() => {
      if (manifest === request) manifest = null;
    });
  }
  return manifest;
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

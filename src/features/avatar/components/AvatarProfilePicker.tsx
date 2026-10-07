import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import AvatarStudioModal from "./AvatarStudioModal";
import type { PixelAvatarConfig } from "../types/avatar";
import { DEFAULT_AVATAR_CONFIG } from "../data/avatarPresets";
import {
  loadStoredAvatarConfig,
  saveStoredAvatarConfig,
  pixelAvatarToDataUri,
  getRandomPixelAvatar,
  createUnlockedPredicate,
  getDeterministicAvatarConfig,
} from "../utils/avatarUtils";
import { fetchAvatarManifest, fetchMyAvatar, saveMyAvatar } from "../services/avatarApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import {
  FaDice,
  FaPencilAlt,
} from "react-icons/fa";
import { Button } from "@/shared/components/Button";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";

interface AvatarProfilePickerProps {
  currentAvatarUrl?: string | null;
  onAvatarChange: (dataUri: string, config: PixelAvatarConfig) => void;
}

function fallbackConfig(username: string | null | undefined): PixelAvatarConfig {
  return (
    loadStoredAvatarConfig() ??
    (username ? getDeterministicAvatarConfig(username) : DEFAULT_AVATAR_CONFIG)
  );
}

export const AvatarProfilePicker: React.FC<AvatarProfilePickerProps> = ({
  currentAvatarUrl,
  onAvatarChange,
}) => {
  const username = useUserDataStore((s) => s.username);
  const [config, setConfig] = useState<PixelAvatarConfig>(() =>
    fallbackConfig(username),
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [isStudioOpen, setIsStudioOpen] = useState(
    () => searchParams.get("studio") === "1",
  );
  const [isRandomizing, setIsRandomizing] = useState(false);
  const onAvatarChangeRef = useRef(onAvatarChange);
  const changedLocallyRef = useRef(false);

  useEffect(() => {
    onAvatarChangeRef.current = onAvatarChange;
  });

  useEffect(() => {
    let active = true;
    fetchMyAvatar()
      .then((res) => {
        if (!active || changedLocallyRef.current) return;
        if (res.loadout && Object.keys(res.loadout).length > 0) {
          const merged = {
            ...DEFAULT_AVATAR_CONFIG,
            ...res.loadout,
          } as PixelAvatarConfig;
          setConfig(merged);
          saveStoredAvatarConfig(merged);
          if (res.svg_data) {
            onAvatarChangeRef.current(res.svg_data, merged);
          }
        } else {
          setConfig(fallbackConfig(username));
        }
      })
      .catch(() => {
        if (!active || changedLocallyRef.current) return;
        setConfig(fallbackConfig(username));
      });
    return () => {
      active = false;
    };
  }, [username]);

  const handleSaveFromStudio = async (
    newConfig: PixelAvatarConfig,
    dataUri: string,
  ) => {
    await saveMyAvatar(newConfig, dataUri);
    changedLocallyRef.current = true;
    setConfig(newConfig);
    saveStoredAvatarConfig(newConfig);
    onAvatarChange(dataUri, newConfig);
  };

  const handleQuickRandomize = async () => {
    setIsRandomizing(true);
    setTimeout(() => setIsRandomizing(false), 300);
    const manifest = await fetchAvatarManifest().catch(() => null);
    if (!manifest) {
      useToastStore.getState().push({ text: "Could not load avatar items" });
      return;
    }
    const random = getRandomPixelAvatar(createUnlockedPredicate(manifest));
    const dataUri = pixelAvatarToDataUri(random);
    try {
      await saveMyAvatar(random, dataUri);
    } catch (err) {
      useToastStore
        .getState()
        .push({ text: getApiError(err, "Could not save avatar") });
      return;
    }
    changedLocallyRef.current = true;
    setConfig(random);
    saveStoredAvatarConfig(random);
    onAvatarChange(dataUri, random);
  };

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="relative group cursor-pointer shrink-0"
            onClick={() => setIsStudioOpen(true)}
            title="Click to customize avatar"
          >
            <UserAvatar
              src={currentAvatarUrl || pixelAvatarToDataUri(config)}
              size={72}
            />

            <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-ui-surface border border-ui-border text-ui-text shadow-xs group-hover:scale-110 transition-transform flex items-center justify-center">
              <FaPencilAlt size={10} />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <h3 className="text-sm font-semibold text-ui-text-heading">
              Custom Pixel Avatar
            </h3>
            <p className="text-xs text-ui-text-muted mt-0.5 leading-relaxed">
              Design your unique pixel avatar with custom hairstyles, colors, accessories, and backdrops.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <Button
            type="button"
            variant="outline"
            size="xs"
            icon={<FaDice className={`text-ui-accent ${isRandomizing ? "animate-spin" : ""}`} />}
            onClick={() => void handleQuickRandomize()}
            title="Randomize avatar"
          >
            Randomize
          </Button>

          <Button
            type="button"
            size="xs"
            icon={<FaPencilAlt size={10} />}
            onClick={() => setIsStudioOpen(true)}
          >
            Customize
          </Button>
        </div>
      </div>

      <AvatarStudioModal
        initialConfig={config}
        isOpen={isStudioOpen}
        onClose={() => {
          setIsStudioOpen(false);
          if (searchParams.has("studio")) {
            const next = new URLSearchParams(searchParams);
            next.delete("studio");
            setSearchParams(next, { replace: true });
          }
        }}
        onSave={handleSaveFromStudio}
      />
    </div>
  );
};

export default AvatarProfilePicker;

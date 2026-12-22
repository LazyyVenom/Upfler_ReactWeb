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
  getDeterministicAvatarConfig,
} from "../utils/avatarUtils";
import { fetchMyAvatar, saveMyAvatar } from "../services/avatarApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { FaPencilAlt } from "react-icons/fa";
import { Button } from "@/shared/components/Button";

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

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs transition-all">
      <div className="flex items-center justify-between gap-4">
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

          <h3 className="text-sm font-semibold text-ui-text-heading">Avatar</h3>
        </div>

        <Button
          type="button"
          size="xs"
          icon={<FaPencilAlt size={10} />}
          onClick={() => setIsStudioOpen(true)}
          className="shrink-0 max-sm:min-h-11"
        >
          Customize
        </Button>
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

import React, { useState, useEffect } from "react";
import UserAvatar from "./UserAvatar";
import AvatarStudioModal from "./AvatarStudioModal";
import type { PixelAvatarConfig } from "../types/avatar";
import { DEFAULT_AVATAR_CONFIG } from "../data/avatarPresets";
import {
  loadStoredAvatarConfig,
  saveStoredAvatarConfig,
  pixelAvatarToDataUri,
  getRandomPixelAvatar,
  getDeterministicAvatarConfig,
} from "../utils/avatarUtils";
import { fetchMyAvatar, saveMyAvatar } from "../services/avatarApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import {
  FaDice,
  FaPencilAlt,
} from "react-icons/fa";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";

interface AvatarProfilePickerProps {
  currentAvatarUrl?: string | null;
  onAvatarChange: (dataUri: string, config: PixelAvatarConfig) => void;
}

export const AvatarProfilePicker: React.FC<AvatarProfilePickerProps> = ({
  currentAvatarUrl,
  onAvatarChange,
}) => {
  const user = useUserDataStore();
  const [config, setConfig] = useState<PixelAvatarConfig>(() => {
    const stored = loadStoredAvatarConfig();
    if (stored) return stored;
    return DEFAULT_AVATAR_CONFIG;
  });
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isRandomizing, setIsRandomizing] = useState(false);

  // Hydrate from backend API (or fallback to localStorage / deterministic)
  useEffect(() => {
    fetchMyAvatar()
      .then((res) => {
        if (res.loadout && Object.keys(res.loadout).length > 0) {
          const merged = {
            ...DEFAULT_AVATAR_CONFIG,
            ...res.loadout,
          } as PixelAvatarConfig;
          setConfig(merged);
          saveStoredAvatarConfig(merged);
          if (res.svg_data) {
            onAvatarChange(res.svg_data, merged);
          }
        } else {
          const stored = loadStoredAvatarConfig();
          if (stored) {
            setConfig(stored);
          } else if (user.username) {
            const deterministic = getDeterministicAvatarConfig(user.username);
            setConfig(deterministic);
          }
        }
      })
      .catch(() => {
        const stored = loadStoredAvatarConfig();
        if (stored) {
          setConfig(stored);
        } else if (user.username) {
          const deterministic = getDeterministicAvatarConfig(user.username);
          setConfig(deterministic);
        }
      });
  }, [user.username]);

  const handleSaveFromStudio = (
    newConfig: PixelAvatarConfig,
    dataUri: string,
  ) => {
    setConfig(newConfig);
    saveStoredAvatarConfig(newConfig);
    saveMyAvatar(newConfig, dataUri).catch(() => {
      // Offline fallback
    });
    onAvatarChange(dataUri, newConfig);
  };

  const handleQuickRandomize = () => {
    setIsRandomizing(true);
    setTimeout(() => setIsRandomizing(false), 300);
    const random = getRandomPixelAvatar();
    setConfig(random);
    saveStoredAvatarConfig(random);
    const dataUri = pixelAvatarToDataUri(random);
    saveMyAvatar(random, dataUri).catch(() => {
      // Offline fallback
    });
    onAvatarChange(dataUri, random);
  };

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs transition-all">
      {/* Top Main Row: Avatar Preview + Info + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {/* Avatar Thumbnail Stage */}
          <div
            className="relative group cursor-pointer shrink-0"
            onClick={() => setIsStudioOpen(true)}
            title="Click to customize avatar"
          >
            <UserAvatar
              src={currentAvatarUrl || pixelAvatarToDataUri(config)}
              size={72}
            />

            {/* Hover Edit Badge */}
            <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-ui-surface border border-ui-border text-ui-text shadow-xs group-hover:scale-110 transition-transform flex items-center justify-center">
              <FaPencilAlt size={10} />
            </div>
          </div>

          {/* Description & Status */}
          <div className="flex flex-col min-w-0">
            <h3 className="text-sm font-semibold text-ui-text-heading">
              Custom Pixel Avatar
            </h3>
            <p className="text-xs text-ui-text-muted mt-0.5 leading-relaxed">
              Design your unique pixel avatar with custom hairstyles, colors, accessories, and backdrops.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <OutlineButton
            type="button"
            onClick={handleQuickRandomize}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
            title="Randomize avatar"
          >
            <FaDice className={`text-ui-accent ${isRandomizing ? "animate-spin" : ""}`} />
            <span>Randomize</span>
          </OutlineButton>

          <DarkButton
            type="button"
            onClick={() => setIsStudioOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium cursor-pointer"
          >
            <FaPencilAlt size={10} />
            <span>Customize</span>
          </DarkButton>
        </div>
      </div>

      {/* Full Studio Modal */}
      <AvatarStudioModal
        initialConfig={config}
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        onSave={handleSaveFromStudio}
      />
    </div>
  );
};

export default AvatarProfilePicker;

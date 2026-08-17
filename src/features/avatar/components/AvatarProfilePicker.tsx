import React, { useState, useEffect } from "react";
import PixelAvatarSvg from "./PixelAvatarSvg";
import AvatarStudioModal from "./AvatarStudioModal";
import type { PixelAvatarConfig } from "../types/avatar";
import { DEFAULT_AVATAR_CONFIG } from "../data/avatarPresets";
import {
  loadStoredAvatarConfig,
  saveStoredAvatarConfig,
  pixelAvatarToDataUri,
  getRandomPixelAvatar,
} from "../utils/avatarUtils";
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
  const [config, setConfig] = useState<PixelAvatarConfig>(DEFAULT_AVATAR_CONFIG);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isRandomizing, setIsRandomizing] = useState(false);

  // Hydrate from localStorage on initial mount
  useEffect(() => {
    const stored = loadStoredAvatarConfig();
    setConfig(stored);
  }, []);

  const handleSaveFromStudio = (
    newConfig: PixelAvatarConfig,
    dataUri: string,
  ) => {
    setConfig(newConfig);
    saveStoredAvatarConfig(newConfig);
    onAvatarChange(dataUri, newConfig);
  };

  const handleQuickRandomize = () => {
    setIsRandomizing(true);
    setTimeout(() => setIsRandomizing(false), 300);
    const random = getRandomPixelAvatar();
    setConfig(random);
    saveStoredAvatarConfig(random);
    const dataUri = pixelAvatarToDataUri(random);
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
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden border border-ui-border bg-ui-surface-inset shadow-2xs group-hover:border-ui-border-bold transition-all flex items-center justify-center">
              {currentAvatarUrl && !currentAvatarUrl.startsWith("data:image/svg+xml") ? (
                <img
                  src={currentAvatarUrl}
                  alt="Profile Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <PixelAvatarSvg config={config} size={72} />
              )}

              {/* Hover Edit Overlay */}
              <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-0.5">
                <FaPencilAlt size={12} />
                <span className="text-[9px] font-semibold uppercase tracking-wider">Edit</span>
              </div>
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

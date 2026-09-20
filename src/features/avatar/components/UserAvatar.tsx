import React, { useState, useMemo } from "react";
import type { PixelAvatarConfig } from "../types/avatar";
import { getDeterministicAvatarConfig, pixelAvatarToDataUri } from "../utils/avatarUtils";

export interface UserAvatarProps {
  src?: string | null;
  username?: string;
  name?: string;
  config?: PixelAvatarConfig;
  size?: number | "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "squircle";
  className?: string;
  onClick?: () => void;
}

const SIZE_MAP = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 64,
  xl: 80,
};

function normalizeAvatarSrc(src?: string | null): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed) return null;

  // If raw SVG markup: <svg ...
  if (trimmed.startsWith("<svg") || trimmed.startsWith("<?xml")) {
    return `data:image/svg+xml;utf8,${encodeURIComponent(trimmed)}`;
  }

  // If data URI containing unencoded characters (e.g. #, <, >)
  if (trimmed.startsWith("data:image/svg+xml")) {
    const rawData = trimmed.replace(/^data:image\/svg\+xml(?:;utf8)?,/, "");
    if (rawData.includes("<") || rawData.includes(">") || (rawData.includes("#") && !rawData.includes("%23"))) {
      try {
        const decoded = decodeURIComponent(rawData);
        return `data:image/svg+xml;utf8,${encodeURIComponent(decoded)}`;
      } catch {
        return `data:image/svg+xml;utf8,${encodeURIComponent(rawData)}`;
      }
    }
    return trimmed;
  }

  return trimmed;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  username,
  name,
  config,
  size = "md",
  shape = "circle",
  className = "",
  onClick,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const pixelSize = typeof size === "number" ? size : SIZE_MAP[size] || 40;
  const shapeClass = shape === "squircle" ? "rounded-2xl" : "rounded-full";

  // Resolve the best avatar source:
  // 1. Explicit normalized src
  // 2. Explicit config loadout
  // 3. Deterministic generated avatar based on username / name
  const avatarSrc = useMemo(() => {
    if (src && src.trim()) {
      return normalizeAvatarSrc(src);
    }
    if (config) {
      return pixelAvatarToDataUri(config);
    }
    const seed = username || name;
    if (seed && seed.trim()) {
      return pixelAvatarToDataUri(getDeterministicAvatarConfig(seed));
    }
    return null;
  }, [src, config, username, name]);

  const hasError = failedSrc === avatarSrc;

  const getInitials = () => {
    const target = name || username || "UP";
    const parts = target.trim().split(" ");
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return target.slice(0, 2).toUpperCase() || "UP";
  };

  return (
    <div
      onClick={onClick}
      style={{
        width: pixelSize,
        height: pixelSize,
        minWidth: pixelSize,
        minHeight: pixelSize,
      }}
      className={`relative inline-flex items-center justify-center font-bold text-xs select-none shrink-0 ${shapeClass} overflow-hidden border border-ui-border-bold/40 shadow-xs bg-ui-card transition-transform ${
        onClick ? "cursor-pointer hover:scale-105 hover:border-brand-primary/50" : ""
      } ${className}`}
    >
      {avatarSrc && !hasError ? (
        <img
          src={avatarSrc}
          alt={name || username || "Avatar"}
          onError={() => setFailedSrc(avatarSrc)}
          className="w-full h-full object-cover select-none"
          draggable="false"
          loading="lazy"
        />
      ) : (
        <span className="flex items-center justify-center w-full h-full text-ui-text-muted bg-ui-card leading-none font-semibold">
          {getInitials()}
        </span>
      )}
    </div>
  );
};

export default UserAvatar;

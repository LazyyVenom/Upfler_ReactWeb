import React from "react";
import type { PixelAvatarConfig } from "../types/avatar";
import {
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
} from "../data/avatarPresets";

interface PixelAvatarSvgProps {
  config: PixelAvatarConfig;
  size?: number;
  className?: string;
}

/**
 * Pure 100% Pixel Art SVG Engine (Strict Integer Coordinate Grid, 0 Curves, 0 Circles)
 * Floating Head Portrait Only (No Neck)
 */
export const PixelAvatarSvg: React.FC<PixelAvatarSvgProps> = ({
  config,
  size = 120,
  className = "",
}) => {
  const skin = SKIN_PALETTES[config.skinTone] || SKIN_PALETTES.peach;
  const hair = HAIR_PALETTES[config.hairColor] || HAIR_PALETTES.brown;
  const eye = EYE_PALETTES[config.eyeColor] || EYE_PALETTES.dark;
  const headwearColor =
    HEADWEAR_PALETTES[config.headwearColor] || HEADWEAR_PALETTES.red;
  const glassesColor =
    GLASSES_PALETTES[config.glassesColor] || GLASSES_PALETTES.black;

  // 1. BACKDROP (Clean Solid Pixels)
  const renderBackground = () => {
    const bgMap: Record<string, string> = {
      emerald: "#15803d",
      ocean: "#1d4ed8",
      sunset: "#ea580c",
      purple: "#6b21a8",
      dark: "#090d16",
      slate: "#334155",
    };
    const fill = bgMap[config.background] || "#15803d";
    return <rect width="32" height="32" fill={fill} />;
  };

  // 2. HEAD & SKIN (Strict Pixel Stepped Contour - 0 Curves)
  const renderHeadAndSkin = () => {
    const renderJawAndChin = () => {
      switch (config.headShape) {
        case "square":
          return (
            <g>
              <rect x="7" y="23" width="18" height="2" fill="#141416" />
              <rect x="8" y="23" width="16" height="2" fill={skin.base} />
              <rect x="9" y="25" width="14" height="2" fill="#141416" />
              <rect x="10" y="25" width="12" height="1" fill={skin.base} />
              <rect x="10" y="26" width="12" height="1" fill={skin.shadow} />
            </g>
          );
        case "round":
          return (
            <g>
              <rect x="8" y="23" width="16" height="1" fill="#141416" />
              <rect x="9" y="23" width="14" height="1" fill={skin.base} />
              <rect x="9" y="24" width="14" height="1" fill="#141416" />
              <rect x="10" y="24" width="12" height="1" fill={skin.base} />
              <rect x="11" y="25" width="10" height="1" fill="#141416" />
              <rect x="12" y="25" width="8" height="1" fill={skin.shadow} />
            </g>
          );
        case "classic":
        default:
          return (
            <g>
              <rect x="8" y="23" width="16" height="1" fill="#141416" />
              <rect x="9" y="23" width="14" height="1" fill={skin.base} />
              <rect x="9" y="24" width="14" height="1" fill="#141416" />
              <rect x="10" y="24" width="12" height="1" fill={skin.base} />
              <rect x="10" y="25" width="12" height="1" fill="#141416" />
              <rect x="11" y="25" width="10" height="1" fill={skin.base} />
              <rect x="12" y="26" width="8" height="1" fill="#141416" />
              <rect x="12" y="25" width="8" height="1" fill={skin.shadow} />
            </g>
          );
      }
    };

    return (
      <g>
        {/* Skull Stepped Dark Border */}
        <rect x="11" y="7" width="10" height="1" fill="#141416" />
        <rect x="9" y="8" width="14" height="2" fill="#141416" />
        <rect x="7" y="10" width="18" height="13" fill="#141416" />

        {/* Ears */}
        {/* Left Ear */}
        <rect x="4" y="14" width="3" height="6" fill="#141416" />
        <rect x="5" y="15" width="2" height="4" fill={skin.base} />
        <rect x="5" y="16" width="1" height="2" fill={skin.shadow} />
        {/* Right Ear */}
        <rect x="25" y="14" width="3" height="6" fill="#141416" />
        <rect x="25" y="15" width="2" height="4" fill={skin.base} />
        <rect x="26" y="16" width="1" height="2" fill={skin.shadow} />

        {/* Face Base Skin Fill */}
        <rect x="10" y="8" width="12" height="2" fill={skin.base} />
        <rect x="8" y="10" width="16" height="13" fill={skin.base} />

        {/* Jaw & Chin Shape */}
        {renderJawAndChin()}

        {/* Cheek side shadows */}
        <rect x="8" y="13" width="1" height="9" fill={skin.shadow} opacity="0.4" />
        <rect x="23" y="13" width="1" height="9" fill={skin.shadow} opacity="0.4" />

        {/* Pixel Nose (2x1 Block) */}
        <rect x="15" y="19" width="2" height="1" fill={skin.shadow} />
        <rect x="15" y="18" width="1" height="1" fill={skin.shadow} opacity="0.5" />
      </g>
    );
  };

  // 3. FACE ACCESSORIES (Pure Pixels)
  const renderAccessory = () => {
    switch (config.accessory) {
      case "blush":
        return (
          <g>
            <rect x="8" y="19" width="3" height="1" fill="#f43f5e" opacity="0.8" />
            <rect x="9" y="19" width="1" height="1" fill="#fb7185" />
            <rect x="21" y="19" width="3" height="1" fill="#f43f5e" opacity="0.8" />
            <rect x="22" y="19" width="1" height="1" fill="#fb7185" />
          </g>
        );
      case "earring":
        return (
          <g>
            <rect x="4" y="19" width="2" height="2" fill="#f59e0b" />
            <rect x="4" y="20" width="1" height="1" fill="#fef08a" />
          </g>
        );
      case "freckles":
        return (
          <g fill="#92400e" opacity="0.75">
            <rect x="9" y="19" width="1" height="1" />
            <rect x="11" y="20" width="1" height="1" />
            <rect x="13" y="19" width="1" height="1" />
            <rect x="18" y="19" width="1" height="1" />
            <rect x="20" y="20" width="1" height="1" />
            <rect x="22" y="19" width="1" height="1" />
          </g>
        );
      default:
        return null;
    }
  };

  // 4. EYES AND EYEBROWS (Crisp 100% Pixel Rectangles)
  const renderEyesAndBrows = () => {
    const renderLeftEye = () => {
      switch (config.eyes) {
        case "happy":
          return (
            <g>
              <rect x="9" y="15" width="3" height="1" fill="#141416" />
              <rect x="8" y="16" width="1" height="1" fill="#141416" />
              <rect x="12" y="16" width="1" height="1" fill="#141416" />
            </g>
          );
        case "cool":
          return (
            <g>
              <rect x="8" y="13" width="5" height="2" fill="#141416" />
              <rect x="9" y="15" width="4" height="2" fill="#ffffff" />
              <rect x="10" y="15" width="3" height="2" fill={eye.iris} />
              <rect x="10" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "wink":
          return (
            <g>
              <rect x="8" y="15" width="2" height="1" fill="#141416" />
              <rect x="10" y="16" width="2" height="1" fill="#141416" />
              <rect x="8" y="17" width="2" height="1" fill="#141416" />
            </g>
          );
        case "focused":
          return (
            <g>
              <rect x="8" y="13" width="5" height="2" fill="#141416" />
              <rect x="8" y="15" width="5" height="2" fill="#ffffff" />
              <rect x="9" y="15" width="3" height="2" fill={eye.iris} />
              <rect x="10" y="15" width="2" height="2" fill={eye.pupil} />
              <rect x="9" y="15" width="1" height="1" fill="#ffffff" />
              <rect x="8" y="17" width="5" height="1" fill="#141416" />
            </g>
          );
        case "trainer":
        default:
          return (
            <g>
              <rect x="8" y="13" width="5" height="1" fill="#141416" />
              <rect x="8" y="14" width="5" height="3" fill="#ffffff" />
              <rect x="9" y="14" width="3" height="3" fill={eye.iris} />
              <rect x="10" y="15" width="2" height="2" fill={eye.pupil} />
              <rect x="9" y="14" width="1" height="1" fill="#ffffff" />
              <rect x="8" y="17" width="5" height="1" fill="#141416" />
            </g>
          );
      }
    };

    const renderRightEye = () => {
      switch (config.eyes) {
        case "happy":
          return (
            <g>
              <rect x="20" y="15" width="3" height="1" fill="#141416" />
              <rect x="19" y="16" width="1" height="1" fill="#141416" />
              <rect x="23" y="16" width="1" height="1" fill="#141416" />
            </g>
          );
        case "cool":
          return (
            <g>
              <rect x="19" y="13" width="5" height="2" fill="#141416" />
              <rect x="19" y="15" width="4" height="2" fill="#ffffff" />
              <rect x="19" y="15" width="3" height="2" fill={eye.iris} />
              <rect x="19" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "focused":
          return (
            <g>
              <rect x="19" y="13" width="5" height="2" fill="#141416" />
              <rect x="19" y="15" width="5" height="2" fill="#ffffff" />
              <rect x="20" y="15" width="3" height="2" fill={eye.iris} />
              <rect x="20" y="15" width="2" height="2" fill={eye.pupil} />
              <rect x="20" y="15" width="1" height="1" fill="#ffffff" />
              <rect x="19" y="17" width="5" height="1" fill="#141416" />
            </g>
          );
        case "wink":
        case "trainer":
        default:
          return (
            <g>
              <rect x="19" y="13" width="5" height="1" fill="#141416" />
              <rect x="19" y="14" width="5" height="3" fill="#ffffff" />
              <rect x="20" y="14" width="3" height="3" fill={eye.iris} />
              <rect x="20" y="15" width="2" height="2" fill={eye.pupil} />
              <rect x="20" y="14" width="1" height="1" fill="#ffffff" />
              <rect x="19" y="17" width="5" height="1" fill="#141416" />
            </g>
          );
      }
    };

    const renderBrows = () => {
      switch (config.eyebrows) {
        case "intense":
          return (
            <g fill={hair.shadow}>
              <rect x="8" y="10" width="2" height="1" />
              <rect x="10" y="11" width="3" height="1" />
              <rect x="19" y="11" width="3" height="1" />
              <rect x="22" y="10" width="2" height="1" />
            </g>
          );
        case "raised":
          return (
            <g fill={hair.shadow}>
              <rect x="8" y="11" width="5" height="1" />
              <rect x="19" y="9" width="5" height="1" />
            </g>
          );
        case "soft":
          return (
            <g fill={hair.shadow} opacity="0.75">
              <rect x="9" y="11" width="4" height="1" />
              <rect x="19" y="11" width="4" height="1" />
            </g>
          );
        case "neutral":
        default:
          return (
            <g fill={hair.shadow}>
              <rect x="8" y="11" width="5" height="1" />
              <rect x="19" y="11" width="5" height="1" />
            </g>
          );
      }
    };

    return (
      <g>
        {renderBrows()}
        {renderLeftEye()}
        {renderRightEye()}
      </g>
    );
  };

  // 5. FACIAL HAIR (100% Pure Pixel Blocks)
  const renderFacialHair = () => {
    switch (config.facialHair) {
      case "stubble":
        return (
          <g fill={hair.shadow} opacity="0.6">
            <rect x="11" y="20" width="1" height="1" />
            <rect x="13" y="20" width="1" height="1" />
            <rect x="15" y="20" width="1" height="1" />
            <rect x="17" y="20" width="1" height="1" />
            <rect x="19" y="20" width="1" height="1" />
            <rect x="12" y="21" width="1" height="1" />
            <rect x="14" y="21" width="1" height="1" />
            <rect x="16" y="21" width="1" height="1" />
            <rect x="18" y="21" width="1" height="1" />
            <rect x="8" y="19" width="1" height="1" />
            <rect x="9" y="21" width="1" height="1" />
            <rect x="8" y="23" width="1" height="1" />
            <rect x="23" y="19" width="1" height="1" />
            <rect x="22" y="21" width="1" height="1" />
            <rect x="23" y="23" width="1" height="1" />
            <rect x="10" y="24" width="1" height="1" />
            <rect x="12" y="24" width="1" height="1" />
            <rect x="14" y="24" width="1" height="1" />
            <rect x="16" y="24" width="1" height="1" />
            <rect x="18" y="24" width="1" height="1" />
            <rect x="20" y="24" width="1" height="1" />
            <rect x="11" y="25" width="1" height="1" />
            <rect x="13" y="25" width="1" height="1" />
            <rect x="15" y="25" width="1" height="1" />
            <rect x="17" y="25" width="1" height="1" />
            <rect x="19" y="25" width="1" height="1" />
          </g>
        );
      case "mustache":
        return (
          <g>
            <rect x="10" y="20" width="12" height="2" fill="#141416" />
            <rect x="11" y="20" width="10" height="2" fill={hair.base} />
            <rect x="13" y="20" width="2" height="1" fill={hair.highlight} />
            <rect x="17" y="20" width="2" height="1" fill={hair.highlight} />
            <rect x="10" y="21" width="1" height="1" fill="#141416" />
            <rect x="21" y="21" width="1" height="1" fill="#141416" />
          </g>
        );
      case "beard":
        return (
          <g>
            {/* Sideburns from ears */}
            <rect x="7" y="16" width="3" height="7" fill="#141416" />
            <rect x="8" y="16" width="2" height="6" fill={hair.base} />
            <rect x="22" y="16" width="3" height="7" fill="#141416" />
            <rect x="22" y="16" width="2" height="6" fill={hair.base} />
            {/* Jawline wrap */}
            <rect x="8" y="21" width="16" height="6" fill="#141416" />
            <rect x="9" y="21" width="14" height="5" fill={hair.base} />
            {/* Mustache */}
            <rect x="10" y="20" width="12" height="2" fill="#141416" />
            <rect x="11" y="20" width="10" height="2" fill={hair.base} />
            <rect x="13" y="20" width="2" height="1" fill={hair.highlight} />
            <rect x="17" y="20" width="2" height="1" fill={hair.highlight} />
            {/* Mouth Cutout Window */}
            <rect x="12" y="22" width="8" height="2" fill={skin.base} />
            {/* Chin Depth */}
            <rect x="11" y="25" width="10" height="2" fill={hair.shadow} />
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 6. MOUTH EXPRESSIONS (Pure Pixels)
  const renderMouth = () => {
    switch (config.mouth) {
      case "smirk":
        return (
          <g>
            <rect x="13" y="23" width="5" height="1" fill="#141416" />
            <rect x="18" y="22" width="2" height="1" fill="#141416" />
          </g>
        );
      case "grin":
        return (
          <g>
            <rect x="12" y="22" width="8" height="3" fill="#141416" />
            <rect x="13" y="22" width="6" height="2" fill="#ffffff" />
            <rect x="14" y="24" width="4" height="1" fill="#be123c" />
          </g>
        );
      case "neutral":
        return (
          <g>
            <rect x="13" y="23" width="6" height="1" fill="#141416" />
          </g>
        );
      case "smile":
      default:
        return (
          <g>
            <rect x="12" y="22" width="1" height="1" fill="#141416" />
            <rect x="13" y="23" width="6" height="1" fill="#141416" />
            <rect x="19" y="22" width="1" height="1" fill="#141416" />
          </g>
        );
    }
  };

  // 7. HAIR FRONT (Pure Pixel Stepped Locks)
  const renderHairFront = () => {
    switch (config.hairStyle) {
      case "spiky":
        return (
          <g>
            <rect x="6" y="9" width="20" height="5" fill="#141416" />
            <rect x="7" y="10" width="18" height="4" fill={hair.base} />
            {/* Spike 1 */}
            <rect x="7" y="4" width="3" height="6" fill="#141416" />
            <rect x="8" y="5" width="2" height="5" fill={hair.base} />
            <rect x="8" y="5" width="1" height="3" fill={hair.highlight} />
            {/* Spike 2 */}
            <rect x="11" y="2" width="4" height="8" fill="#141416" />
            <rect x="12" y="3" width="3" height="7" fill={hair.base} />
            <rect x="12" y="3" width="2" height="4" fill={hair.highlight} />
            {/* Spike 3 */}
            <rect x="16" y="2" width="4" height="8" fill="#141416" />
            <rect x="17" y="3" width="3" height="7" fill={hair.base} />
            <rect x="17" y="3" width="2" height="4" fill={hair.highlight} />
            {/* Spike 4 */}
            <rect x="21" y="4" width="3" height="6" fill="#141416" />
            <rect x="22" y="5" width="2" height="5" fill={hair.base} />
            <rect x="22" y="5" width="1" height="3" fill={hair.highlight} />
            {/* Bang Locks */}
            <rect x="8" y="12" width="3" height="2" fill={hair.base} />
            <rect x="14" y="12" width="4" height="3" fill={hair.base} />
            <rect x="21" y="12" width="3" height="2" fill={hair.base} />
            {/* Sideburns */}
            <rect x="6" y="11" width="2" height="7" fill={hair.base} />
            <rect x="24" y="11" width="2" height="7" fill={hair.base} />
          </g>
        );
      case "messy":
        return (
          <g>
            <rect x="5" y="6" width="22" height="7" fill="#141416" />
            <rect x="6" y="7" width="20" height="6" fill={hair.base} />
            <rect x="9" y="6" width="10" height="2" fill={hair.highlight} />
            <rect x="7" y="12" width="4" height="3" fill={hair.base} />
            <rect x="13" y="12" width="5" height="3" fill={hair.base} />
            <rect x="20" y="12" width="4" height="3" fill={hair.base} />
            <rect x="5" y="11" width="3" height="7" fill={hair.base} />
            <rect x="24" y="11" width="3" height="7" fill={hair.base} />
          </g>
        );
      case "sidePart":
        return (
          <g>
            <rect x="6" y="6" width="20" height="7" fill="#141416" />
            <rect x="7" y="7" width="18" height="6" fill={hair.base} />
            <rect x="9" y="7" width="12" height="2" fill={hair.highlight} />
            <rect x="7" y="11" width="15" height="2" fill={hair.base} />
            <rect x="14" y="13" width="6" height="2" fill={hair.base} />
            <rect x="6" y="11" width="2" height="7" fill={hair.base} />
            <rect x="24" y="11" width="2" height="6" fill={hair.base} />
          </g>
        );
      case "curly":
        return (
          <g>
            <rect x="5" y="4" width="22" height="9" fill="#141416" />
            <rect x="6" y="5" width="20" height="8" fill={hair.base} />
            <rect x="4" y="7" width="4" height="8" fill={hair.base} />
            <rect x="24" y="7" width="4" height="8" fill={hair.base} />
            <rect x="9" y="5" width="14" height="2" fill={hair.highlight} />
            <rect x="7" y="12" width="18" height="2" fill={hair.base} />
          </g>
        );
      case "buzz":
        return (
          <g>
            <rect x="8" y="7" width="16" height="4" fill="#141416" />
            <rect x="9" y="8" width="14" height="3" fill={hair.shadow} />
            <rect x="7" y="10" width="2" height="6" fill={hair.shadow} />
            <rect x="23" y="10" width="2" height="6" fill={hair.shadow} />
          </g>
        );
      case "trainer":
      default:
        return (
          <g>
            <rect x="6" y="6" width="20" height="7" fill="#141416" />
            <rect x="7" y="7" width="18" height="6" fill={hair.base} />
            <rect x="9" y="7" width="12" height="2" fill={hair.highlight} />
            <rect x="8" y="11" width="3" height="3" fill={hair.base} />
            <rect x="13" y="12" width="4" height="3" fill={hair.base} />
            <rect x="19" y="11" width="4" height="3" fill={hair.base} />
            <rect x="6" y="11" width="2" height="7" fill={hair.base} />
            <rect x="24" y="11" width="2" height="7" fill={hair.base} />
          </g>
        );
    }
  };

  // 8. HEADWEAR & HATS (Pure Pixels)
  const renderHeadwear = () => {
    switch (config.headwear) {
      case "trainerCap":
        return (
          <g>
            <rect x="6" y="4" width="20" height="8" fill="#141416" />
            <rect x="7" y="5" width="18" height="7" fill={headwearColor.base} />
            <rect x="11" y="5" width="10" height="5" fill="#ffffff" />
            <rect x="14" y="6" width="4" height="3" fill={headwearColor.base} />
            <rect x="15" y="7" width="2" height="1" fill="#ffffff" />
            <rect x="5" y="11" width="22" height="3" fill="#141416" />
            <rect x="6" y="11" width="20" height="2" fill={headwearColor.shadow} />
            <rect x="14" y="13" width="12" height="1" fill="#141416" opacity="0.5" />
          </g>
        );
      case "beanie":
        return (
          <g>
            <rect x="6" y="4" width="20" height="8" fill="#141416" />
            <rect x="7" y="5" width="18" height="7" fill={headwearColor.base} />
            <rect x="10" y="5" width="12" height="2" fill={headwearColor.accent} />
            <rect x="5" y="10" width="22" height="4" fill="#141416" />
            <rect x="6" y="11" width="20" height="2" fill={headwearColor.shadow} />
            <rect x="14" y="2" width="4" height="3" fill={headwearColor.accent} />
          </g>
        );
      case "headphones":
        return (
          <g>
            <rect x="7" y="3" width="18" height="4" fill="#141416" />
            <rect x="8" y="4" width="16" height="2" fill={headwearColor.accent} />
            <rect x="3" y="12" width="5" height="10" fill="#141416" />
            <rect x="4" y="13" width="3" height="8" fill={headwearColor.base} />
            <rect x="4" y="16" width="3" height="2" fill={headwearColor.accent} />
            <rect x="24" y="12" width="5" height="10" fill="#141416" />
            <rect x="25" y="13" width="3" height="8" fill={headwearColor.base} />
            <rect x="25" y="16" width="3" height="2" fill={headwearColor.accent} />
          </g>
        );
      case "bandana":
        return (
          <g>
            <rect x="6" y="9" width="20" height="4" fill="#141416" />
            <rect x="7" y="10" width="18" height="3" fill={headwearColor.base} />
            <rect x="10" y="10" width="12" height="1" fill={headwearColor.accent} />
            <rect x="4" y="10" width="3" height="6" fill={headwearColor.shadow} />
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 9. GLASSES & SHADES (Pure Pixels)
  const renderGlasses = () => {
    switch (config.glasses) {
      case "pixelShades":
        return (
          <g>
            <rect x="6" y="13" width="20" height="6" fill="#000000" />
            <rect x="7" y="14" width="18" height="4" fill={glassesColor.lens} />
            <rect x="8" y="14" width="2" height="1" fill={glassesColor.glint} />
            <rect x="10" y="15" width="2" height="1" fill={glassesColor.glint} />
            <rect x="12" y="16" width="2" height="1" fill={glassesColor.glint} />
            <rect x="18" y="14" width="2" height="1" fill={glassesColor.glint} />
            <rect x="20" y="15" width="2" height="1" fill={glassesColor.glint} />
            <rect x="22" y="16" width="2" height="1" fill={glassesColor.glint} />
          </g>
        );
      case "retroRound":
        return (
          <g>
            <rect x="7" y="13" width="7" height="6" fill={glassesColor.frame} />
            <rect x="8" y="14" width="5" height="4" fill="#ffffff" opacity="0.25" />
            <rect x="18" y="13" width="7" height="6" fill={glassesColor.frame} />
            <rect x="19" y="14" width="5" height="4" fill="#ffffff" opacity="0.25" />
            <rect x="14" y="15" width="4" height="1" fill={glassesColor.frame} />
          </g>
        );
      case "vrVisor":
        return (
          <g>
            <rect x="6" y="13" width="20" height="6" fill="#0f172a" />
            <rect x="7" y="14" width="18" height="4" fill={glassesColor.lens} />
            <rect x="8" y="15" width="16" height="2" fill={glassesColor.glint} />
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 10. PARTICLE AURAS (Clean Subtle Pixel Sparkles)
  const renderAura = () => {
    if (config.aura === "sparkles") {
      return (
        <g fill="#ffffff" opacity="0.9">
          <rect x="3" y="6" width="1" height="2" />
          <rect x="2" y="7" width="3" height="1" />
          <rect x="28" y="5" width="1" height="2" />
          <rect x="27" y="6" width="3" height="1" />
          <rect x="4" y="24" width="1" height="2" />
          <rect x="3" y="25" width="3" height="1" />
          <rect x="27" y="23" width="1" height="2" />
          <rect x="26" y="24" width="3" height="1" />
        </g>
      );
    }
    return null;
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`select-none ${className}`}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
    >
      {renderBackground()}
      {renderHeadAndSkin()}
      {renderAccessory()}
      {renderEyesAndBrows()}
      {renderFacialHair()}
      {renderMouth()}
      {renderHairFront()}
      {renderHeadwear()}
      {renderGlasses()}
      {renderAura()}
    </svg>
  );
};

export default PixelAvatarSvg;

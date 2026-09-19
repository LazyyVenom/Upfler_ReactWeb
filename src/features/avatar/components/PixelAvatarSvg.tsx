import React from "react";
import type { PixelAvatarConfig } from "../types/avatar";
import {
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
  BACKGROUND_PALETTES,
  SHIRT_PALETTES,
} from "../data/avatarPresets";

interface PixelAvatarSvgProps {
  config: PixelAvatarConfig;
  size?: number;
  className?: string;
}

/**
 * Chunky Neo-Retro Pixel Art SVG Engine (Strict Integer Coordinate Grid, 0 Curves, 0 Circles)
 * Floating Head Portrait with Bold Silhouettes matching reference style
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
  const shirt =
    SHIRT_PALETTES[config.shirtColor || "navy"] || SHIRT_PALETTES.navy;

  const outline = "#0c0805";

  // 0. NECK & SIMPLE ROUND-NECK T-SHIRT (Classic Crewneck & Stepped Silhouette)
  const renderNeckAndShirt = () => {
    return (
      <g>
        {/* Neck Column (Rows 22..26, seamless under chin) */}
        <rect x="11" y="22" width="10" height="5" fill={outline} />
        <rect x="12" y="22" width="8" height="5" fill={skin.base} />
        {/* Under-chin cast shadow */}
        <rect x="12" y="22" width="8" height="3" fill={skin.shadow} />

        {/* T-Shirt Shoulder & Body Outer Silhouette (Merged Polygon, 0 seams) */}
        <polygon
          points="9,27 23,27 23,28 25,28 25,29 27,29 27,30 29,30 29,32 3,32 3,30 5,30 5,29 7,29 7,28 9,28"
          fill={outline}
        />

        {/* Main T-Shirt Body Fabric Fill */}
        <polygon
          points="10,28 22,28 22,29 24,29 24,30 26,30 26,31 28,31 28,32 4,32 4,31 6,31 6,30 8,30 8,29 10,29"
          fill={shirt.base}
        />

        {/* Simple Round-Neck Crew Collar Scoop */}
        {/* Neckline scoop border separating skin from collar */}
        <rect x="12" y="27" width="8" height="1" fill={outline} />
        {/* Collar band: corners at row 27, curved front band at row 28 */}
        <rect x="11" y="27" width="1" height="1" fill={shirt.collar} />
        <rect x="20" y="27" width="1" height="1" fill={shirt.collar} />
        <rect x="12" y="28" width="8" height="1" fill={shirt.collar} />
      </g>
    );
  };

  // 1. HEAD & SKIN (Chunky Stepped Silhouette)
  const renderHeadAndSkin = () => {
    const renderJawAndChin = () => {
      switch (config.headShape) {
        case "square":
          return (
            <g>
              <rect x="7" y="22" width="18" height="2" fill={outline} />
              <rect x="8" y="22" width="16" height="2" fill={skin.base} />
              <rect x="9" y="24" width="14" height="2" fill={outline} />
              <rect x="10" y="24" width="12" height="1" fill={skin.shadow} />
            </g>
          );
        case "round":
          return (
            <g>
              <rect x="8" y="22" width="16" height="1" fill={outline} />
              <rect x="9" y="22" width="14" height="1" fill={skin.base} />
              <rect x="9" y="23" width="14" height="1" fill={outline} />
              <rect x="10" y="23" width="12" height="1" fill={skin.base} />
              <rect x="11" y="24" width="10" height="1" fill={outline} />
              <rect x="12" y="24" width="8" height="1" fill={skin.shadow} />
            </g>
          );
        case "classic":
        default:
          return (
            <g>
              <rect x="8" y="22" width="16" height="2" fill={outline} />
              <rect x="9" y="22" width="14" height="1" fill={skin.base} />
              <rect x="10" y="23" width="12" height="2" fill={outline} />
              <rect x="11" y="23" width="10" height="1" fill={skin.shadow} />
              <rect x="12" y="24" width="8" height="1" fill={outline} />
            </g>
          );
      }
    };

    return (
      <g>
        {/* Ears */}
        {/* Left Ear */}
        <rect x="4" y="13" width="3" height="6" fill={outline} />
        <rect x="5" y="14" width="2" height="4" fill={skin.base} />
        <rect x="5" y="15" width="1" height="2" fill={skin.shadow} />
        {/* Right Ear */}
        <rect x="25" y="13" width="3" height="6" fill={outline} />
        <rect x="25" y="14" width="2" height="4" fill={skin.base} />
        <rect x="26" y="15" width="1" height="2" fill={skin.shadow} />

        {/* Face Base */}
        <rect x="6" y="8" width="20" height="15" fill={outline} />
        <rect x="7" y="8" width="18" height="14" fill={skin.base} />

        {/* Jaw & Chin */}
        {renderJawAndChin()}
      </g>
    );
  };

  // 3. FACE ACCESSORIES (Chunky Pure Pixels)
  const renderAccessory = () => {
    switch (config.accessory) {
      case "blush":
        return (
          <g>
            <rect x="9" y="17" width="3" height="1" fill="#f43f5e" opacity="0.65" />
            <rect x="19" y="17" width="3" height="1" fill="#f43f5e" opacity="0.65" />
          </g>
        );
      case "earring": {
        const isHeadphones = config.headwear === "headphones";
        if (isHeadphones) {
          return (
            <g>
              <rect x="4" y="21" width="2" height="2" fill="#f59e0b" />
              <rect x="4" y="21" width="1" height="1" fill="#fef08a" />
              <rect x="26" y="21" width="2" height="2" fill="#f59e0b" />
              <rect x="27" y="21" width="1" height="1" fill="#fef08a" />
            </g>
          );
        }
        return (
          <g>
            <rect x="4" y="17" width="2" height="2" fill="#f59e0b" />
            <rect x="4" y="17" width="1" height="1" fill="#fef08a" />
            <rect x="26" y="17" width="2" height="2" fill="#f59e0b" />
            <rect x="27" y="17" width="1" height="1" fill="#fef08a" />
          </g>
        );
      }
      case "freckles":
      default:
        return null;
    }
  };

  // 4. EYES AND EYEBROWS (Chunky Bold Blocks)
  const renderEyesAndBrows = () => {
    const renderLeftEye = () => {
      switch (config.eyes) {
        case "happy":
          return (
            <g>
              <rect x="9" y="15" width="1" height="1" fill={outline} />
              <rect x="10" y="14" width="2" height="1" fill={outline} />
              <rect x="12" y="15" width="1" height="1" fill={outline} />
            </g>
          );
        case "cool":
          return (
            <g>
              <rect x="9" y="14" width="4" height="2" fill={outline} />
              <rect x="10" y="15" width="2" height="1" fill={eye.iris} />
              <rect x="10" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "focused":
          return (
            <g>
              <rect x="9" y="15" width="3" height="2" fill={outline} />
              <rect x="9" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "wink":
        case "trainer":
        default:
          return (
            <g>
              <rect x="9" y="14" width="3" height="3" fill={outline} />
              <rect x="9" y="15" width="2" height="2" fill={eye.iris} />
              <rect x="10" y="15" width="1" height="1" fill={eye.pupil} />
              <rect x="9" y="14" width="1" height="1" fill="#ffffff" />
            </g>
          );
      }
    };

    const renderRightEye = () => {
      switch (config.eyes) {
        case "happy":
          return (
            <g>
              <rect x="18" y="15" width="1" height="1" fill={outline} />
              <rect x="19" y="14" width="2" height="1" fill={outline} />
              <rect x="21" y="15" width="1" height="1" fill={outline} />
            </g>
          );
        case "cool":
          return (
            <g>
              <rect x="18" y="14" width="4" height="2" fill={outline} />
              <rect x="19" y="15" width="2" height="1" fill={eye.iris} />
              <rect x="19" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "focused":
          return (
            <g>
              <rect x="19" y="15" width="3" height="2" fill={outline} />
              <rect x="19" y="15" width="1" height="1" fill="#ffffff" />
            </g>
          );
        case "wink":
          return (
            <g>
              <rect x="18" y="14" width="1" height="1" fill={outline} />
              <rect x="19" y="15" width="4" height="1" fill={outline} />
            </g>
          );
        case "trainer":
        default:
          return (
            <g>
              <rect x="19" y="14" width="3" height="3" fill={outline} />
              <rect x="19" y="15" width="2" height="2" fill={eye.iris} />
              <rect x="20" y="15" width="1" height="1" fill={eye.pupil} />
              <rect x="19" y="14" width="1" height="1" fill="#ffffff" />
            </g>
          );
      }
    };

    const renderBrows = () => {
      switch (config.eyebrows) {
        case "intense":
          return (
            <g fill={outline}>
              <rect x="8" y="11" width="2" height="1" />
              <rect x="10" y="12" width="3" height="1" />
              <rect x="18" y="12" width="3" height="1" />
              <rect x="21" y="11" width="2" height="1" />
            </g>
          );
        case "raised":
          return (
            <g fill={outline}>
              <rect x="8" y="12" width="4" height="1" />
              <rect x="19" y="10" width="4" height="1" />
            </g>
          );
        case "soft":
          return (
            <g fill={outline}>
              <rect x="8" y="12" width="3" height="1" />
              <rect x="10" y="11" width="2" height="1" />
              <rect x="19" y="11" width="2" height="1" />
              <rect x="20" y="12" width="3" height="1" />
            </g>
          );
        case "neutral":
        default:
          return (
            <g fill={outline}>
              <rect x="8" y="12" width="4" height="1" />
              <rect x="19" y="12" width="4" height="1" />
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

  // 5. FACIAL HAIR (Chunky Retro Wrap)
  const renderFacialHair = () => {
    const renderBeardMouthSlot = () => {
      switch (config.mouth) {
        case "grin":
          return (
            <g>
              <rect x="12" y="19" width="8" height="2" fill={outline} />
              <rect x="13" y="19" width="6" height="1" fill="#ffffff" />
            </g>
          );
        case "smirk":
          return (
            <g>
              <rect x="13" y="19" width="6" height="2" fill={outline} />
              <rect x="14" y="19" width="4" height="1" fill="#dc2626" />
            </g>
          );
        case "smile":
          return (
            <g>
              <rect x="13" y="19" width="6" height="2" fill={outline} />
              <rect x="14" y="19" width="4" height="1" fill="#dc2626" />
            </g>
          );
        case "neutral":
        default:
          return (
            <g>
              <rect x="13" y="19" width="6" height="1" fill={outline} />
            </g>
          );
      }
    };

    switch (config.facialHair) {
      case "shaved":
      case "stubble":
        return (
          <g fill={outline} opacity="0.35">
            {/* Upper lip */}
            <rect x="12" y="18" width="1" height="1" />
            <rect x="14" y="18" width="1" height="1" />
            <rect x="17" y="18" width="1" height="1" />
            <rect x="19" y="18" width="1" height="1" />

            {/* Left jaw/sideburn */}
            <rect x="7" y="18" width="1" height="1" />
            <rect x="8" y="19" width="1" height="1" />
            <rect x="7" y="20" width="1" height="1" />
            <rect x="9" y="21" width="1" height="1" />

            {/* Right jaw/sideburn */}
            <rect x="24" y="18" width="1" height="1" />
            <rect x="23" y="19" width="1" height="1" />
            <rect x="24" y="20" width="1" height="1" />
            <rect x="22" y="21" width="1" height="1" />

            {/* Chin & lower jawline */}
            <rect x="11" y="21" width="1" height="1" />
            <rect x="13" y="21" width="1" height="1" />
            <rect x="15" y="21" width="1" height="1" />
            <rect x="18" y="21" width="1" height="1" />
            <rect x="20" y="21" width="1" height="1" />

            <rect x="10" y="22" width="1" height="1" />
            <rect x="12" y="22" width="1" height="1" />
            <rect x="14" y="22" width="1" height="1" />
            <rect x="17" y="22" width="1" height="1" />
            <rect x="19" y="22" width="1" height="1" />
            <rect x="21" y="22" width="1" height="1" />

            <rect x="11" y="23" width="1" height="1" />
            <rect x="13" y="23" width="1" height="1" />
            <rect x="15" y="23" width="1" height="1" />
            <rect x="18" y="23" width="1" height="1" />

            <rect x="12" y="24" width="1" height="1" />
            <rect x="14" y="24" width="1" height="1" />
            <rect x="17" y="24" width="1" height="1" />
          </g>
        );
      case "mustache":
        return (
          <g>
            <rect x="11" y="18" width="10" height="2" fill={outline} />
            <rect x="12" y="18" width="8" height="1" fill={hair.base} />
            <rect x="10" y="19" width="1" height="1" fill={outline} />
            <rect x="21" y="19" width="1" height="1" fill={outline} />
          </g>
        );
      case "lightBeard":
        return (
          <g>
            {/* Sideburns seamlessly connected from ear to jaw */}
            <rect x="6" y="16" width="2" height="6" fill={outline} />
            <rect x="7" y="17" width="1" height="4" fill={hair.base} />
            <rect x="24" y="16" width="2" height="6" fill={outline} />
            <rect x="24" y="17" width="1" height="4" fill={hair.base} />

            {/* Jawline Trim */}
            <rect x="8" y="21" width="3" height="2" fill={outline} />
            <rect x="8" y="21" width="2" height="1" fill={hair.base} />
            <rect x="21" y="21" width="3" height="2" fill={outline} />
            <rect x="22" y="21" width="2" height="1" fill={hair.base} />

            {/* Neat Trimmed Chin */}
            <rect x="10" y="23" width="12" height="2" fill={outline} />
            <rect x="11" y="23" width="10" height="1" fill={hair.base} />
            <rect x="12" y="24" width="8" height="1" fill={outline} />

            {/* Trimmed Mustache */}
            <rect x="11" y="18" width="10" height="2" fill={outline} />
            <rect x="12" y="18" width="8" height="2" fill={hair.base} />
            <rect x="10" y="19" width="1" height="1" fill={outline} />
            <rect x="21" y="19" width="1" height="1" fill={outline} />
            <rect x="13" y="18" width="2" height="1" fill={hair.highlight} />
            <rect x="17" y="18" width="2" height="1" fill={hair.highlight} />
          </g>
        );
      case "beard":
        return (
          <g>
            {/* Sideburns */}
            <rect x="6" y="16" width="2" height="6" fill={outline} />
            <rect x="7" y="17" width="1" height="5" fill={hair.base} />
            <rect x="24" y="16" width="2" height="6" fill={outline} />
            <rect x="24" y="17" width="1" height="5" fill={hair.base} />

            {/* Chin beard base */}
            <rect x="7" y="21" width="18" height="4" fill={outline} />
            <rect x="8" y="21" width="16" height="3" fill={hair.base} />
            <rect x="9" y="24" width="14" height="2" fill={outline} />
            <rect x="10" y="24" width="12" height="1" fill={hair.base} />
            <rect x="11" y="25" width="10" height="1" fill={outline} />

            {/* Mustache */}
            <rect x="10" y="18" width="12" height="2" fill={outline} />
            <rect x="11" y="18" width="10" height="1" fill={hair.base} />
            <rect x="10" y="19" width="1" height="1" fill={outline} />
            <rect x="21" y="19" width="1" height="1" fill={outline} />

            {/* Skin Cutout behind mouth */}
            <rect x="12" y="19" width="8" height="2" fill={skin.base} />

            {/* Dynamic Mouth Open Slot in Beard */}
            {renderBeardMouthSlot()}
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 6. MOUTH EXPRESSIONS (Pure Pixels - rendered if not full beard)
  const renderMouth = () => {
    if (config.facialHair === "beard") return null;

    switch (config.mouth) {
      case "smirk":
        return (
          <g>
            <rect x="14" y="22" width="4" height="1" fill={outline} />
            <rect x="18" y="21" width="2" height="1" fill={outline} />
          </g>
        );
      case "grin":
        return (
          <g>
            <rect x="13" y="20" width="6" height="3" fill={outline} />
            <rect x="14" y="20" width="4" height="2" fill="#ffffff" />
            <rect x="14" y="22" width="4" height="1" fill="#dc2626" />
          </g>
        );
      case "neutral":
        return (
          <g>
            <rect x="14" y="21" width="4" height="1" fill={outline} />
          </g>
        );
      case "smile":
      default:
        return (
          <g>
            <rect x="13" y="21" width="1" height="1" fill={outline} />
            <rect x="14" y="22" width="4" height="1" fill={outline} />
            <rect x="18" y="21" width="1" height="1" fill={outline} />
          </g>
        );
    }
  };

  // 7. HAIR FRONT (Chunky Silhouette Locks)
  const renderHairFront = () => {
    const hasHat = config.headwear === "trainerCap" || config.headwear === "beanie";
    const hasHeadwearExceptBandana = config.headwear && config.headwear !== "none" && config.headwear !== "bandana";

    switch (config.hairStyle) {
      case "spiky":
        return (
          <g>
            {/* Chunky Anime Spikes */}
            {!hasHeadwearExceptBandana && (
              <g>
                <rect x="8" y="2" width="3" height="3" fill={outline} />
                <rect x="9" y="3" width="1" height="2" fill={hair.base} />
                <rect x="13" y="1" width="4" height="4" fill={outline} />
                <rect x="14" y="2" width="2" height="3" fill={hair.base} />
                <rect x="14" y="2" width="1" height="2" fill={hair.highlight} />
                <rect x="19" y="2" width="4" height="3" fill={outline} />
                <rect x="20" y="3" width="2" height="2" fill={hair.base} />
                <rect x="24" y="4" width="3" height="3" fill={outline} />
                <rect x="24" y="5" width="2" height="2" fill={hair.base} />
              </g>
            )}
            <rect x="5" y="5" width="22" height="6" fill={outline} />
            <rect x="6" y="5" width="20" height="6" fill={hair.base} />
            <rect x="8" y="6" width="15" height="2" fill={hair.highlight} />

            {/* Bangs & Side Locks */}
            <rect x="6" y="9" width="3" height="4" fill={outline} />
            <rect x="7" y="9" width="2" height="3" fill={hair.base} />
            <rect x="7" y="12" width="1" height="1" fill={outline} />
            <rect x="13" y="8" width="5" height="3" fill={outline} />
            <rect x="14" y="8" width="3" height="2" fill={hair.base} />
            <rect x="23" y="9" width="3" height="4" fill={outline} />
            <rect x="23" y="9" width="2" height="3" fill={hair.base} />
            <rect x="24" y="12" width="1" height="1" fill={outline} />
          </g>
        );
      case "messy":
        return (
          <g>
            {!hasHat && (
              <g>
                <rect x="7" y="3" width="3" height="3" fill={outline} />
                <rect x="8" y="4" width="1" height="2" fill={hair.base} />
                <rect x="11" y="2" width="4" height="4" fill={outline} />
                <rect x="12" y="3" width="2" height="3" fill={hair.base} />
                <rect x="17" y="2" width="4" height="4" fill={outline} />
                <rect x="18" y="3" width="2" height="3" fill={hair.base} />
                <rect x="22" y="3" width="4" height="3" fill={outline} />
                <rect x="23" y="4" width="2" height="2" fill={hair.base} />
              </g>
            )}
            <rect x="5" y="5" width="22" height="7" fill={outline} />
            <rect x="6" y="6" width="20" height="6" fill={hair.base} />
            <rect x="6" y="9" width="4" height="4" fill={outline} />
            <rect x="7" y="9" width="2" height="3" fill={hair.base} />
            <rect x="12" y="8" width="7" height="3" fill={outline} />
            <rect x="13" y="8" width="5" height="2" fill={hair.base} />
            <rect x="22" y="9" width="4" height="4" fill={outline} />
            <rect x="23" y="9" width="2" height="3" fill={hair.base} />
          </g>
        );
      case "sidePart":
        return (
          <g>
            {!hasHat && (
              <rect x="8" y="3" width="16" height="4" fill={outline} />
            )}
            <rect x="6" y="5" width="20" height="6" fill={outline} />
            <rect x="9" y="4" width="14" height="4" fill={hair.base} />
            <rect x="7" y="5" width="18" height="6" fill={hair.base} />
            <rect x="9" y="5" width="12" height="2" fill={hair.highlight} />
            {/* Swept Bangs */}
            <rect x="6" y="9" width="4" height="5" fill={outline} />
            <rect x="7" y="9" width="2" height="4" fill={hair.base} />
            <rect x="10" y="8" width="10" height="3" fill={outline} />
            <rect x="10" y="8" width="9" height="2" fill={hair.base} />
            <rect x="23" y="9" width="3" height="3" fill={outline} />
            <rect x="23" y="9" width="2" height="2" fill={hair.base} />
          </g>
        );
      case "curly":
        return (
          <g>
            {!hasHat && (
              <g>
                <rect x="7" y="2" width="5" height="4" fill={outline} />
                <rect x="8" y="3" width="3" height="3" fill={hair.base} />
                <rect x="13" y="2" width="5" height="4" fill={outline} />
                <rect x="14" y="3" width="3" height="3" fill={hair.base} />
                <rect x="19" y="2" width="5" height="4" fill={outline} />
                <rect x="20" y="3" width="3" height="3" fill={hair.base} />
              </g>
            )}
            <rect x="5" y="5" width="22" height="7" fill={outline} />
            <rect x="6" y="6" width="20" height="6" fill={hair.base} />
            <rect x="4" y="8" width="4" height="5" fill={outline} />
            <rect x="5" y="9" width="2" height="4" fill={hair.base} />
            <rect x="24" y="8" width="4" height="5" fill={outline} />
            <rect x="25" y="9" width="2" height="4" fill={hair.base} />
            <rect x="9" y="9" width="14" height="2" fill={outline} />
            <rect x="10" y="9" width="12" height="1" fill={hair.base} />
          </g>
        );
      case "buzz":
        return (
          <g>
            <rect x="7" y="5" width="18" height="5" fill={outline} />
            <rect x="6" y="7" width="20" height="4" fill={outline} />
            <rect x="8" y="6" width="16" height="4" fill={hair.base} />
            <rect x="7" y="7" width="18" height="3" fill={hair.base} />
            <rect x="8" y="8" width="16" height="1" fill={hair.highlight} opacity="0.6" />
            <rect x="6" y="9" width="2" height="4" fill={outline} />
            <rect x="7" y="9" width="1" height="3" fill={hair.base} />
            <rect x="24" y="9" width="2" height="4" fill={outline} />
            <rect x="24" y="9" width="1" height="3" fill={hair.base} />
          </g>
        );
      case "trainer":
      default:
        return (
          <g>
            {/* Top Tufts matching reference */}
            {!hasHat && (
              <g>
                <rect x="9" y="3" width="2" height="2" fill={outline} />
                <rect x="15" y="3" width="3" height="2" fill={outline} />
                <rect x="23" y="4" width="2" height="2" fill={outline} />
              </g>
            )}

            {/* Hair Body */}
            <rect x="6" y="5" width="20" height="7" fill={outline} />
            <rect x="5" y="7" width="22" height="6" fill={outline} />
            <rect x="7" y="5" width="18" height="6" fill={hair.base} />
            <rect x="6" y="7" width="20" height="5" fill={hair.base} />
            <rect x="8" y="6" width="15" height="2" fill={hair.highlight} />

            {/* Side Locks */}
            <rect x="5" y="8" width="3" height="9" fill={outline} />
            <rect x="6" y="8" width="2" height="8" fill={hair.base} />
            <rect x="24" y="8" width="3" height="9" fill={outline} />
            <rect x="24" y="8" width="2" height="8" fill={hair.base} />

            {/* Organic Bangs (Layered Tufts, No flat black bar!) */}
            <rect x="6" y="9" width="3" height="4" fill={outline} />
            <rect x="7" y="9" width="2" height="3" fill={hair.base} />
            <rect x="10" y="8" width="4" height="3" fill={outline} />
            <rect x="11" y="8" width="3" height="2" fill={hair.base} />
            <rect x="16" y="8" width="4" height="3" fill={outline} />
            <rect x="17" y="8" width="3" height="2" fill={hair.base} />
            <rect x="23" y="9" width="3" height="4" fill={outline} />
            <rect x="23" y="9" width="2" height="3" fill={hair.base} />
          </g>
        );
    }
  };

  // 8. HEADWEAR & HATS (Chunky Bold Fits)
  const renderHeadwear = () => {
    switch (config.headwear) {
      case "trainerCap":
        return (
          <g>
            <rect x="5" y="3" width="22" height="7" fill={outline} />
            <rect x="6" y="4" width="20" height="6" fill={headwearColor.base} />
            <rect x="11" y="4" width="10" height="5" fill={headwearColor.accent} />
            <rect x="14" y="5" width="4" height="3" fill={headwearColor.base} />
            <rect x="4" y="9" width="24" height="3" fill={outline} />
            <rect x="5" y="9" width="22" height="2" fill={headwearColor.shadow} />
          </g>
        );
      case "beanie":
        return (
          <g>
            <rect x="5" y="2" width="22" height="8" fill={outline} />
            <rect x="6" y="3" width="20" height="7" fill={headwearColor.base} />
            <rect x="9" y="3" width="14" height="2" fill={headwearColor.accent} />
            <rect x="4" y="8" width="24" height="4" fill={outline} />
            <rect x="5" y="9" width="22" height="2" fill={headwearColor.shadow} />
            <rect x="14" y="1" width="4" height="3" fill={outline} />
            <rect x="15" y="1" width="2" height="2" fill={headwearColor.accent} />
          </g>
        );
      case "headphones":
        return (
          <g>
            <rect x="6" y="2" width="20" height="4" fill={outline} />
            <rect x="7" y="3" width="18" height="2" fill={headwearColor.accent} />
            <rect x="2" y="11" width="5" height="11" fill={outline} />
            <rect x="3" y="12" width="3" height="9" fill={headwearColor.base} />
            <rect x="3" y="15" width="3" height="3" fill={headwearColor.accent} />
            <rect x="25" y="11" width="5" height="11" fill={outline} />
            <rect x="26" y="12" width="3" height="9" fill={headwearColor.base} />
            <rect x="26" y="15" width="3" height="3" fill={headwearColor.accent} />
          </g>
        );
      case "bandana":
        return (
          <g>
            <rect x="5" y="7" width="22" height="4" fill={outline} />
            <rect x="6" y="8" width="20" height="3" fill={headwearColor.base} />
            <rect x="10" y="8" width="12" height="1" fill={headwearColor.accent} />
            <rect x="2" y="8" width="4" height="7" fill={outline} />
            <rect x="3" y="9" width="2" height="5" fill={headwearColor.shadow} />
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 9. GLASSES & SHADES (Chunky Frames)
  const renderGlasses = () => {
    switch (config.glasses) {
      case "pixelShades":
        return (
          <g>
            <rect x="6" y="13" width="20" height="5" fill={outline} />
            <rect x="7" y="14" width="18" height="3" fill={glassesColor.lens} />
            <rect x="8" y="14" width="2" height="1" fill={glassesColor.glint} />
            <rect x="10" y="15" width="2" height="1" fill={glassesColor.glint} />
            <rect x="18" y="14" width="2" height="1" fill={glassesColor.glint} />
            <rect x="20" y="15" width="2" height="1" fill={glassesColor.glint} />
          </g>
        );
      case "retroRound":
        return (
          <g>
            {/* Left Frame & Lens */}
            <rect x="8" y="12" width="6" height="1" fill={outline} />
            <rect x="7" y="13" width="8" height="5" fill={outline} />
            <rect x="8" y="18" width="6" height="1" fill={outline} />
            <rect x="9" y="13" width="4" height="1" fill="#ffffff" opacity="0.35" />
            <rect x="8" y="14" width="6" height="3" fill="#ffffff" opacity="0.35" />
            <rect x="9" y="17" width="4" height="1" fill="#ffffff" opacity="0.35" />
            <rect x="9" y="14" width="1" height="2" fill="#ffffff" />

            {/* Right Frame & Lens */}
            <rect x="18" y="12" width="6" height="1" fill={outline} />
            <rect x="17" y="13" width="8" height="5" fill={outline} />
            <rect x="18" y="18" width="6" height="1" fill={outline} />
            <rect x="19" y="13" width="4" height="1" fill="#ffffff" opacity="0.35" />
            <rect x="18" y="14" width="6" height="3" fill="#ffffff" opacity="0.35" />
            <rect x="19" y="17" width="4" height="1" fill="#ffffff" opacity="0.35" />
            <rect x="19" y="14" width="1" height="2" fill="#ffffff" />

            {/* Bridge */}
            <rect x="14" y="14" width="4" height="2" fill={outline} />
          </g>
        );
      case "vrVisor":
        return (
          <g>
            <rect x="5" y="13" width="22" height="5" fill={outline} />
            <rect x="6" y="14" width="20" height="3" fill="#0f172a" />
            <rect x="7" y="14" width="18" height="2" fill="#38bdf8" />
            <rect x="8" y="14" width="3" height="1" fill="#e0f2fe" />
          </g>
        );
      case "none":
      default:
        return null;
    }
  };

  // 10. PARTICLE AURAS (Subtle Sparkles)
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

  const renderBackground = () => {
    if (config.background === "none" || config.bgColor === "transparent") {
      return null;
    }
    const bg =
      (config.background && BACKGROUND_PALETTES[config.background]) || null;
    const bgColor =
      config.bgColor && config.bgColor !== "transparent"
        ? config.bgColor
        : bg?.base;
    if (!bgColor || bgColor === "transparent") return null;
    return <rect width="32" height="32" fill={bgColor} />;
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
      {renderNeckAndShirt()}
      {renderHeadAndSkin()}
      {renderEyesAndBrows()}
      {renderMouth()}
      {renderHairFront()}
      {renderFacialHair()}
      {renderHeadwear()}
      {renderAccessory()}
      {renderGlasses()}
      {renderAura()}
    </svg>
  );
};

export default PixelAvatarSvg;


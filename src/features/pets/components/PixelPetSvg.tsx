import React from "react";
import type { PetSpeciesId, PetStage, PetMood } from "../types/pet";
import { PET_SPECIES_CATALOG } from "../data/petSpecies";

interface PixelPetSvgProps {
  speciesId: PetSpeciesId;
  stage: PetStage;
  mood?: PetMood;
  size?: number;
  className?: string;
  animate?: boolean;
}

/**
 * Universal Neo-Retro Integer Grid Pixel Art Pet SVG Engine
 * Strict integer coordinates with shapeRendering="crispEdges" matching PixelAvatarSvg standard.
 */
export const PixelPetSvg: React.FC<PixelPetSvgProps> = ({
  speciesId,
  stage,
  mood = "content",
  size = 96,
  className = "",
  animate = true,
}) => {
  const config = PET_SPECIES_CATALOG[speciesId] || PET_SPECIES_CATALOG.fox;
  const p = config.palette;
  const dark = p.dark;

  // Eye renderer based on mood
  const renderEyes = (lx: number, rx: number, y: number) => {
    switch (mood) {
      case "sleepy":
        return (
          <g>
            {/* Sleeping flat line eyes */}
            <rect x={lx} y={y + 1} width="3" height="1" fill={dark} />
            <rect x={rx} y={y + 1} width="3" height="1" fill={dark} />
          </g>
        );
      case "hungry":
        return (
          <g>
            {/* Hungry pleading eyes with teardrop highlight */}
            <rect x={lx} y={y} width="3" height="3" fill={dark} />
            <rect x={lx} y={y} width="2" height="2" fill={p.eye} />
            <rect x={lx} y={y} width="1" height="1" fill="#ffffff" />
            <rect x={rx} y={y} width="3" height="3" fill={dark} />
            <rect x={rx} y={y} width="2" height="2" fill={p.eye} />
            <rect x={rx} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
      case "ecstatic":
        return (
          <g>
            {/* Sparkle star / happy curve eyes */}
            <rect x={lx} y={y} width="3" height="1" fill={dark} />
            <rect x={lx - 1} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={lx + 3} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={rx} y={y} width="3" height="1" fill={dark} />
            <rect x={rx - 1} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={rx + 3} y={y + 1} width="1" height="1" fill={dark} />
            {/* Cheerful blush */}
            <rect x={lx - 2} y={y + 3} width="2" height="1" fill="#f43f5e" opacity="0.8" />
            <rect x={rx + 3} y={y + 3} width="2" height="1" fill="#f43f5e" opacity="0.8" />
          </g>
        );
      case "content":
      default:
        return (
          <g>
            {/* Bright, friendly pupil with white specular shine */}
            <rect x={lx} y={y} width="3" height="3" fill={dark} />
            <rect x={lx} y={y} width="2" height="2" fill={p.eye} />
            <rect x={lx} y={y} width="1" height="1" fill="#ffffff" />
            <rect x={rx} y={y} width="3" height="3" fill={dark} />
            <rect x={rx} y={y} width="2" height="2" fill={p.eye} />
            <rect x={rx} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
    }
  };

  // 1. KITSUNE FOX RENDERER
  const renderFox = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Baby Fox Ears */}
          <rect x="7" y="5" width="4" height="6" fill={dark} />
          <rect x="8" y="6" width="2" height="4" fill={p.primary} />
          <rect x="9" y="7" width="1" height="2" fill={p.light} />

          <rect x="21" y="5" width="4" height="6" fill={dark} />
          <rect x="22" y="6" width="2" height="4" fill={p.primary} />
          <rect x="22" y="7" width="1" height="2" fill={p.light} />

          {/* Baby Tail */}
          <rect x="21" y="16" width="7" height="6" fill={dark} />
          <rect x="22" y="17" width="5" height="4" fill={p.primary} />
          <rect x="25" y="17" width="2" height="2" fill={p.light} />

          {/* Head & Body */}
          <rect x="8" y="10" width="16" height="12" fill={dark} />
          <rect x="9" y="11" width="14" height="10" fill={p.primary} />

          {/* White cheeks & muzzle */}
          <rect x="9" y="15" width="3" height="6" fill={p.light} />
          <rect x="20" y="15" width="3" height="6" fill={p.light} />
          <rect x="12" y="17" width="8" height="4" fill={p.light} />

          {/* Tiny black nose */}
          <rect x="15" y="16" width="2" height="1" fill={dark} />

          {/* Eyes */}
          {renderEyes(11, 18, 13)}

          {/* Tiny Baby Paws */}
          <rect x="10" y="22" width="4" height="3" fill={dark} />
          <rect x="11" y="22" width="2" height="2" fill={p.light} />
          <rect x="18" y="22" width="4" height="3" fill={dark} />
          <rect x="19" y="22" width="2" height="2" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Dual Puffy Tails */}
          <rect x="23" y="14" width="7" height="6" fill={dark} />
          <rect x="24" y="15" width="5" height="4" fill={p.primary} />
          <rect x="27" y="15" width="2" height="2" fill={p.light} />
          <rect x="2" y="15" width="6" height="5" fill={dark} />
          <rect x="3" y="16" width="4" height="3" fill={p.primary} />
          <rect x="3" y="16" width="2" height="2" fill={p.light} />

          {/* Tall Sharp Ears with Inner fluff */}
          <rect x="7" y="3" width="5" height="8" fill={dark} />
          <rect x="8" y="4" width="3" height="6" fill={p.primary} />
          <rect x="9" y="5" width="2" height="4" fill={p.light} />

          <rect x="20" y="3" width="5" height="8" fill={dark} />
          <rect x="21" y="4" width="3" height="6" fill={p.primary} />
          <rect x="21" y="5" width="2" height="4" fill={p.light} />

          {/* Head & Body */}
          <rect x="8" y="9" width="16" height="15" fill={dark} />
          <rect x="9" y="10" width="14" height="13" fill={p.primary} />

          {/* White Chest Ruff */}
          <rect x="8" y="14" width="3" height="7" fill={p.light} />
          <rect x="21" y="14" width="3" height="7" fill={p.light} />
          <rect x="11" y="17" width="10" height="6" fill={p.light} />

          {/* Sleek Nose */}
          <rect x="15" y="15" width="2" height="2" fill={dark} />

          {/* Eyes */}
          {renderEyes(11, 18, 12)}

          {/* Paws */}
          <rect x="10" y="24" width="4" height="3" fill={dark} />
          <rect x="11" y="24" width="2" height="2" fill={dark} />
          <rect x="18" y="24" width="4" height="3" fill={dark} />
          <rect x="19" y="24" width="2" height="2" fill={dark} />
        </g>
      );
    }

    // stage === "awakened" (Nine-Tailed Celestial Kitsune)
    return (
      <g>
        {/* Floating Spirit Flame Aura Particles */}
        <rect x="4" y="2" width="2" height="2" fill={p.aura} opacity="0.9" />
        <rect x="26" y="2" width="2" height="2" fill={p.aura} opacity="0.9" />
        <rect x="2" y="12" width="2" height="2" fill={p.aura} opacity="0.8" />
        <rect x="28" y="12" width="2" height="2" fill={p.aura} opacity="0.8" />

        {/* Majestic 9-Tail Fan Backdrop */}
        <rect x="1" y="8" width="5" height="14" fill={dark} />
        <rect x="2" y="9" width="3" height="12" fill={p.secondary} />
        <rect x="2" y="9" width="3" height="3" fill={p.aura} />

        <rect x="26" y="8" width="5" height="14" fill={dark} />
        <rect x="27" y="9" width="3" height="12" fill={p.secondary} />
        <rect x="27" y="9" width="3" height="3" fill={p.aura} />

        {/* Kitsune Ears with Cyan Tips */}
        <rect x="6" y="1" width="5" height="9" fill={dark} />
        <rect x="7" y="2" width="3" height="7" fill={p.primary} />
        <rect x="7" y="2" width="3" height="2" fill={p.aura} />
        <rect x="8" y="4" width="2" height="4" fill={p.light} />

        <rect x="21" y="1" width="5" height="9" fill={dark} />
        <rect x="22" y="2" width="3" height="7" fill={p.primary} />
        <rect x="22" y="2" width="3" height="2" fill={p.aura} />
        <rect x="22" y="4" width="2" height="4" fill={p.light} />

        {/* Head & Body */}
        <rect x="7" y="8" width="18" height="16" fill={dark} />
        <rect x="8" y="9" width="16" height="14" fill={p.primary} />

        {/* Celestial Forehead Mark */}
        <rect x="15" y="8" width="2" height="3" fill={p.aura} />
        <rect x="14" y="9" width="4" height="1" fill={p.aura} />

        {/* White Spirit Ruff */}
        <rect x="7" y="13" width="4" height="8" fill={p.light} />
        <rect x="21" y="13" width="4" height="8" fill={p.light} />
        <rect x="11" y="16" width="10" height="7" fill={p.light} />

        {/* Sleek Nose */}
        <rect x="15" y="15" width="2" height="1" fill={dark} />

        {/* Glowing Celestial Eyes */}
        {renderEyes(11, 18, 12)}

        {/* Paws */}
        <rect x="9" y="24" width="4" height="3" fill={dark} />
        <rect x="10" y="24" width="2" height="2" fill={p.aura} />
        <rect x="19" y="24" width="4" height="3" fill={dark} />
        <rect x="20" y="24" width="2" height="2" fill={p.aura} />
      </g>
    );
  };

  // 2. CYBER KITTY RENDERER
  const renderKitty = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Baby Kitten Ears */}
          <rect x="8" y="6" width="4" height="5" fill={dark} />
          <rect x="9" y="7" width="2" height="3" fill={p.primary} />
          <rect x="20" y="6" width="4" height="5" fill={dark} />
          <rect x="21" y="7" width="2" height="3" fill={p.primary} />

          {/* Tiny Tail */}
          <rect x="23" y="16" width="5" height="4" fill={dark} />
          <rect x="24" y="17" width="3" height="2" fill={p.primary} />

          {/* Head & Body */}
          <rect x="8" y="10" width="16" height="12" fill={dark} />
          <rect x="9" y="11" width="14" height="10" fill={p.primary} />

          {/* Muzzle & Whiskers */}
          <rect x="13" y="16" width="6" height="4" fill={p.light} />
          <rect x="15" y="15" width="2" height="1" fill="#f43f5e" />
          <rect x="6" y="16" width="2" height="1" fill={dark} />
          <rect x="24" y="16" width="2" height="1" fill={dark} />

          {/* Eyes */}
          {renderEyes(11, 18, 13)}

          {/* Collar with neon bell */}
          <rect x="11" y="20" width="10" height="2" fill={dark} />
          <rect x="12" y="20" width="8" height="1" fill={p.secondary} />
          <rect x="15" y="21" width="2" height="2" fill="#22c55e" />

          {/* Baby Paws */}
          <rect x="10" y="22" width="4" height="2" fill={dark} />
          <rect x="11" y="22" width="2" height="1" fill={p.light} />
          <rect x="18" y="22" width="4" height="2" fill={dark} />
          <rect x="19" y="22" width="2" height="1" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Cyber Antenna Tail */}
          <rect x="23" y="12" width="6" height="8" fill={dark} />
          <rect x="24" y="13" width="4" height="6" fill={p.secondary} />
          <rect x="26" y="11" width="2" height="2" fill="#22c55e" />

          {/* Pointy Cyber Ears */}
          <rect x="7" y="4" width="5" height="7" fill={dark} />
          <rect x="8" y="5" width="3" height="5" fill={p.primary} />
          <rect x="9" y="6" width="1" height="3" fill="#22c55e" />

          <rect x="20" y="4" width="5" height="7" fill={dark} />
          <rect x="21" y="5" width="3" height="5" fill={p.primary} />
          <rect x="22" y="6" width="1" height="3" fill="#22c55e" />

          {/* Head & Body */}
          <rect x="8" y="9" width="16" height="15" fill={dark} />
          <rect x="9" y="10" width="14" height="13" fill={p.primary} />

          {/* Cyber Holographic Visor Bar */}
          <rect x="9" y="12" width="14" height="4" fill="#22c55e" opacity="0.9" />
          <rect x="10" y="13" width="12" height="2" fill="#86efac" />

          {/* Muzzle */}
          <rect x="13" y="16" width="6" height="4" fill={p.light} />
          <rect x="15" y="16" width="2" height="1" fill={dark} />

          {/* Paws */}
          <rect x="10" y="24" width="4" height="2" fill={dark} />
          <rect x="11" y="24" width="2" height="1" fill="#22c55e" />
          <rect x="18" y="24" width="4" height="2" fill={dark} />
          <rect x="19" y="24" width="2" height="1" fill="#22c55e" />
        </g>
      );
    }

    // Awakened (Cyberpunk Panther)
    return (
      <g>
        {/* Holographic Pulse Ring */}
        <rect x="5" y="2" width="3" height="1" fill={p.aura} />
        <rect x="24" y="2" width="3" height="1" fill={p.aura} />
        <rect x="2" y="14" width="1" height="4" fill={p.aura} />
        <rect x="29" y="14" width="1" height="4" fill={p.aura} />

        {/* Dual Neon Power Tails */}
        <rect x="24" y="9" width="7" height="12" fill={dark} />
        <rect x="25" y="10" width="5" height="10" fill={p.secondary} />
        <rect x="27" y="8" width="2" height="3" fill="#22c55e" />

        {/* Armored Cyber Ears */}
        <rect x="6" y="3" width="6" height="8" fill={dark} />
        <rect x="7" y="4" width="4" height="6" fill={p.primary} />
        <rect x="8" y="5" width="2" height="4" fill="#22c55e" />

        <rect x="20" y="3" width="6" height="8" fill={dark} />
        <rect x="21" y="4" width="4" height="6" fill={p.primary} />
        <rect x="22" y="5" width="2" height="4" fill="#22c55e" />

        {/* Head & Body */}
        <rect x="7" y="8" width="18" height="16" fill={dark} />
        <rect x="8" y="9" width="16" height="14" fill={p.primary} />

        {/* Circuit Pattern Lines */}
        <rect x="8" y="10" width="3" height="1" fill="#22c55e" />
        <rect x="21" y="10" width="3" height="1" fill="#22c55e" />

        {/* Dual Neon Laser Eyes */}
        {renderEyes(10, 19, 12)}

        {/* Carbon Fiber Muzzle */}
        <rect x="13" y="16" width="6" height="4" fill={p.dark} />
        <rect x="14" y="17" width="4" height="2" fill="#22c55e" />

        {/* Armored Neon Paws */}
        <rect x="9" y="24" width="4" height="3" fill={dark} />
        <rect x="10" y="24" width="2" height="2" fill="#22c55e" />
        <rect x="19" y="24" width="4" height="3" fill={dark} />
        <rect x="20" y="24" width="2" height="2" fill="#22c55e" />
      </g>
    );
  };

  // 3. PIXEL SHIBA RENDERER
  const renderShiba = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Folded Puppy Ears */}
          <rect x="7" y="6" width="5" height="5" fill={dark} />
          <rect x="8" y="7" width="3" height="3" fill={p.primary} />
          <rect x="20" y="6" width="5" height="5" fill={dark} />
          <rect x="21" y="7" width="3" height="3" fill={p.primary} />

          {/* Curled Tail */}
          <rect x="22" y="15" width="5" height="5" fill={dark} />
          <rect x="23" y="16" width="3" height="3" fill={p.primary} />
          <rect x="23" y="16" width="1" height="1" fill={p.light} />

          {/* Head & Body */}
          <rect x="8" y="9" width="16" height="13" fill={dark} />
          <rect x="9" y="10" width="14" height="11" fill={p.primary} />

          {/* Shiba White Brow Dots */}
          <rect x="11" y="10" width="2" height="1" fill={p.light} />
          <rect x="19" y="10" width="2" height="1" fill={p.light} />

          {/* White Muzzle & Chest */}
          <rect x="12" y="15" width="8" height="6" fill={p.light} />
          <rect x="15" y="15" width="2" height="2" fill={dark} />

          {/* Eyes */}
          {renderEyes(11, 18, 12)}

          {/* Puppy Paws */}
          <rect x="10" y="22" width="4" height="2" fill={dark} />
          <rect x="11" y="22" width="2" height="1" fill={p.light} />
          <rect x="18" y="22" width="4" height="2" fill={dark} />
          <rect x="19" y="22" width="2" height="1" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Proud Curled Tail */}
          <rect x="22" y="12" width="6" height="7" fill={dark} />
          <rect x="23" y="13" width="4" height="5" fill={p.primary} />
          <rect x="24" y="14" width="2" height="2" fill={p.light} />

          {/* Perked Ears */}
          <rect x="7" y="4" width="5" height="7" fill={dark} />
          <rect x="8" y="5" width="3" height="5" fill={p.primary} />
          <rect x="20" y="4" width="5" height="7" fill={dark} />
          <rect x="21" y="5" width="3" height="5" fill={p.primary} />

          {/* Head & Body */}
          <rect x="8" y="8" width="16" height="16" fill={dark} />
          <rect x="9" y="9" width="14" height="14" fill={p.primary} />

          {/* Shiba White Brow Dots */}
          <rect x="11" y="9" width="2" height="2" fill={p.light} />
          <rect x="19" y="9" width="2" height="2" fill={p.light} />

          {/* Red Adventurer Bandana */}
          <rect x="8" y="19" width="16" height="3" fill="#ef4444" />
          <rect x="14" y="21" width="4" height="3" fill="#dc2626" />

          {/* White Muzzle */}
          <rect x="12" y="14" width="8" height="5" fill={p.light} />
          <rect x="15" y="14" width="2" height="2" fill={dark} />

          {/* Eyes */}
          {renderEyes(11, 18, 12)}

          {/* Paws */}
          <rect x="10" y="24" width="4" height="2" fill={dark} />
          <rect x="11" y="24" width="2" height="1" fill={p.light} />
          <rect x="18" y="24" width="4" height="2" fill={dark} />
          <rect x="19" y="24" width="2" height="1" fill={p.light} />
        </g>
      );
    }

    // Awakened (Armored Guardian Shiba)
    return (
      <g>
        {/* Golden Hero Crest Halo */}
        <rect x="14" y="1" width="4" height="2" fill="#fbbf24" />
        <rect x="12" y="2" width="8" height="1" fill="#f59e0b" />
        <rect x="15" y="0" width="2" height="1" fill="#ffffff" />

        {/* Proud Curled Armored Tail */}
        <rect x="23" y="10" width="7" height="9" fill={dark} />
        <rect x="24" y="11" width="5" height="7" fill={p.primary} />
        <rect x="25" y="12" width="3" height="3" fill="#fbbf24" />

        {/* Hero Caped Shoulder Plates */}
        <rect x="5" y="15" width="3" height="8" fill="#fbbf24" />
        <rect x="24" y="15" width="3" height="8" fill="#fbbf24" />

        {/* Ears with Gold Tips */}
        <rect x="6" y="3" width="6" height="8" fill={dark} />
        <rect x="7" y="4" width="4" height="6" fill={p.primary} />
        <rect x="7" y="4" width="4" height="2" fill="#fbbf24" />

        <rect x="20" y="3" width="6" height="8" fill={dark} />
        <rect x="21" y="4" width="4" height="6" fill={p.primary} />
        <rect x="21" y="4" width="4" height="2" fill="#fbbf24" />

        {/* Head & Body */}
        <rect x="7" y="8" width="18" height="16" fill={dark} />
        <rect x="8" y="9" width="16" height="14" fill={p.primary} />

        {/* Glowing Brows */}
        <rect x="10" y="9" width="3" height="2" fill="#ffffff" />
        <rect x="19" y="9" width="3" height="2" fill="#ffffff" />

        {/* Golden Guardian Chest Armor */}
        <rect x="11" y="18" width="10" height="5" fill="#fbbf24" />
        <rect x="13" y="19" width="6" height="3" fill="#f59e0b" />
        <rect x="15" y="20" width="2" height="1" fill="#ffffff" />

        {/* White Muzzle */}
        <rect x="12" y="13" width="8" height="5" fill={p.light} />
        <rect x="15" y="13" width="2" height="2" fill={dark} />

        {/* Eyes */}
        {renderEyes(11, 18, 12)}

        {/* Golden Paws */}
        <rect x="9" y="24" width="4" height="3" fill={dark} />
        <rect x="10" y="24" width="2" height="2" fill="#fbbf24" />
        <rect x="19" y="24" width="4" height="3" fill={dark} />
        <rect x="20" y="24" width="2" height="2" fill="#fbbf24" />
      </g>
    );
  };

  // 4. ASTRAL OWL RENDERER
  const renderOwl = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Round Owlet Body */}
          <rect x="8" y="8" width="16" height="16" fill={dark} />
          <rect x="9" y="9" width="14" height="14" fill={p.primary} />

          {/* Owlet Ear Tufts */}
          <rect x="8" y="6" width="3" height="3" fill={dark} />
          <rect x="9" y="7" width="1" height="1" fill={p.accent} />
          <rect x="21" y="6" width="3" height="3" fill={dark} />
          <rect x="22" y="7" width="1" height="1" fill={p.accent} />

          {/* Starlight Feather Belly */}
          <rect x="11" y="15" width="10" height="7" fill={p.light} />
          <rect x="13" y="17" width="2" height="1" fill={p.accent} />
          <rect x="17" y="17" width="2" height="1" fill={p.accent} />

          {/* Tiny Beak */}
          <rect x="15" y="14" width="2" height="2" fill="#f59e0b" />

          {/* Big Round Owl Eyes */}
          {renderEyes(10, 19, 11)}

          {/* Feet */}
          <rect x="11" y="24" width="3" height="2" fill="#f59e0b" />
          <rect x="18" y="24" width="3" height="2" fill="#f59e0b" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Scholar Wings */}
          <rect x="5" y="11" width="4" height="10" fill={dark} />
          <rect x="6" y="12" width="2" height="8" fill={p.secondary} />
          <rect x="23" y="11" width="4" height="10" fill={dark} />
          <rect x="24" y="12" width="2" height="8" fill={p.secondary} />

          {/* Horned Feather Tufts */}
          <rect x="7" y="4" width="4" height="6" fill={dark} />
          <rect x="8" y="5" width="2" height="4" fill={p.accent} />
          <rect x="21" y="4" width="4" height="6" fill={dark} />
          <rect x="22" y="5" width="2" height="4" fill={p.accent} />

          {/* Head & Body */}
          <rect x="8" y="8" width="16" height="16" fill={dark} />
          <rect x="9" y="9" width="14" height="14" fill={p.primary} />

          {/* Scholar Spectacles / Eyeglasses */}
          <rect x="9" y="11" width="5" height="5" fill="#fbbf24" opacity="0.4" />
          <rect x="9" y="11" width="5" height="1" fill="#fbbf24" />
          <rect x="18" y="11" width="5" height="5" fill="#fbbf24" opacity="0.4" />
          <rect x="18" y="11" width="5" height="1" fill="#fbbf24" />
          <rect x="14" y="12" width="4" height="1" fill="#fbbf24" />

          {/* Starlight Feather Belly */}
          <rect x="11" y="16" width="10" height="6" fill={p.light} />

          {/* Beak */}
          <rect x="15" y="14" width="2" height="3" fill="#f59e0b" />

          {/* Eyes */}
          {renderEyes(10, 19, 12)}

          {/* Feet */}
          <rect x="11" y="24" width="3" height="2" fill="#f59e0b" />
          <rect x="18" y="24" width="3" height="2" fill="#f59e0b" />
        </g>
      );
    }

    // Awakened (Cosmic Arch-Owl)
    return (
      <g>
        {/* Floating Constellation Stars */}
        <rect x="3" y="4" width="2" height="2" fill="#ffffff" />
        <rect x="27" y="4" width="2" height="2" fill="#ffffff" />
        <rect x="15" y="0" width="2" height="2" fill={p.accent} />

        {/* Majestic Spread Star Wings */}
        <rect x="1" y="9" width="7" height="14" fill={dark} />
        <rect x="2" y="10" width="5" height="12" fill={p.secondary} />
        <rect x="3" y="11" width="2" height="2" fill="#ffffff" />

        <rect x="24" y="9" width="7" height="14" fill={dark} />
        <rect x="25" y="10" width="5" height="12" fill={p.secondary} />
        <rect x="27" y="11" width="2" height="2" fill="#ffffff" />

        {/* Cosmic Crown Tufts */}
        <rect x="6" y="2" width="5" height="8" fill={dark} />
        <rect x="7" y="3" width="3" height="6" fill={p.accent} />
        <rect x="21" y="2" width="5" height="8" fill={dark} />
        <rect x="22" y="3" width="3" height="6" fill={p.accent} />

        {/* Head & Body */}
        <rect x="7" y="7" width="18" height="17" fill={dark} />
        <rect x="8" y="8" width="16" height="15" fill={p.primary} />

        {/* Third Eye Cosmic Crest */}
        <rect x="15" y="8" width="2" height="2" fill="#fbbf24" />

        {/* Nebula Feather Belly */}
        <rect x="10" y="16" width="12" height="6" fill={p.light} />
        <rect x="12" y="17" width="2" height="2" fill={p.accent} />
        <rect x="18" y="17" width="2" height="2" fill={p.accent} />

        {/* Beak */}
        <rect x="15" y="14" width="2" height="3" fill="#f59e0b" />

        {/* Golden Cosmic Eyes */}
        {renderEyes(10, 19, 11)}

        {/* Golden Talons */}
        <rect x="10" y="24" width="4" height="2" fill="#f59e0b" />
        <rect x="18" y="24" width="4" height="2" fill="#f59e0b" />
      </g>
    );
  };

  // 5. EMERALD JADE DRAGON RENDERER
  const renderDragon = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Cracked Ancient Eggshell with Gold Inset */}
          <rect x="6" y="16" width="20" height="9" fill={dark} />
          <rect x="7" y="17" width="18" height="7" fill="#f8fafc" />
          <rect x="8" y="18" width="16" height="2" fill="#e2e8f0" />
          <rect x="9" y="15" width="3" height="3" fill="#f8fafc" />
          <rect x="15" y="16" width="2" height="2" fill="#f8fafc" />
          <rect x="20" y="15" width="3" height="3" fill="#f8fafc" />

          {/* Golden Eggshell Runes */}
          <rect x="11" y="20" width="2" height="2" fill="#fbbf24" />
          <rect x="19" y="20" width="2" height="2" fill="#fbbf24" />

          {/* Emerald Horns with Golden Tips */}
          <rect x="7" y="4" width="4" height="6" fill={dark} />
          <rect x="8" y="5" width="2" height="4" fill={p.primary} />
          <rect x="8" y="4" width="2" height="2" fill="#fbbf24" />

          <rect x="21" y="4" width="4" height="6" fill={dark} />
          <rect x="22" y="5" width="2" height="4" fill={p.primary} />
          <rect x="22" y="4" width="2" height="2" fill="#fbbf24" />

          {/* Baby Jade Dragon Head */}
          <rect x="8" y="8" width="16" height="10" fill={dark} />
          <rect x="9" y="9" width="14" height="8" fill={p.primary} />

          {/* Mint Cheek Spikes */}
          <rect x="6" y="12" width="3" height="2" fill={dark} />
          <rect x="7" y="12" width="2" height="1" fill={p.accent} />
          <rect x="23" y="12" width="3" height="2" fill={dark} />
          <rect x="23" y="12" width="2" height="1" fill={p.accent} />

          {/* Cute Snout with Tiny Nostrils */}
          <rect x="12" y="12" width="8" height="5" fill={p.secondary} />
          <rect x="13" y="13" width="6" height="3" fill={p.accent} />
          <rect x="14" y="14" width="1" height="1" fill={dark} />
          <rect x="17" y="14" width="1" height="1" fill={dark} />

          {/* Big Golden Amber Dragon Eyes */}
          {renderEyes(11, 18, 10)}

          {/* Tiny Green Smoke Puff */}
          <rect x="19" y="8" width="2" height="2" fill={p.aura} opacity="0.8" />
          <rect x="20" y="6" width="1" height="1" fill={p.accent} opacity="0.9" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Emerald Bat Wings with Mint Membrane */}
          <rect x="2" y="7" width="7" height="11" fill={dark} />
          <rect x="3" y="8" width="5" height="9" fill={p.secondary} />
          <rect x="4" y="9" width="3" height="6" fill={p.accent} />
          <rect x="2" y="6" width="2" height="2" fill="#fbbf24" />

          <rect x="23" y="7" width="7" height="11" fill={dark} />
          <rect x="24" y="8" width="5" height="9" fill={p.secondary} />
          <rect x="25" y="9" width="3" height="6" fill={p.accent} />
          <rect x="28" y="6" width="2" height="2" fill="#fbbf24" />

          {/* Spiked Jade Tail with Golden Barb */}
          <rect x="24" y="16" width="7" height="7" fill={dark} />
          <rect x="25" y="17" width="5" height="5" fill={p.primary} />
          <rect x="28" y="15" width="3" height="3" fill="#fbbf24" />
          <rect x="27" y="18" width="2" height="2" fill={p.accent} />

          {/* Emerald Curved Horns */}
          <rect x="6" y="2" width="5" height="8" fill={dark} />
          <rect x="7" y="3" width="3" height="6" fill={p.primary} />
          <rect x="7" y="2" width="3" height="2" fill="#fbbf24" />

          <rect x="21" y="2" width="5" height="8" fill={dark} />
          <rect x="22" y="3" width="3" height="6" fill={p.primary} />
          <rect x="22" y="2" width="3" height="2" fill="#fbbf24" />

          {/* Head & Body */}
          <rect x="8" y="7" width="16" height="17" fill={dark} />
          <rect x="9" y="8" width="14" height="15" fill={p.primary} />

          {/* Golden Chest Scale Armor Plates */}
          <rect x="12" y="15" width="8" height="7" fill="#fbbf24" />
          <rect x="13" y="16" width="6" height="5" fill="#fef08a" />
          <rect x="14" y="17" width="4" height="3" fill="#f59e0b" />

          {/* Cheek Hornlets */}
          <rect x="6" y="11" width="3" height="3" fill={dark} />
          <rect x="7" y="11" width="2" height="2" fill={p.accent} />
          <rect x="23" y="11" width="3" height="3" fill={dark} />
          <rect x="23" y="11" width="2" height="2" fill={p.accent} />

          {/* Dragon Snout with Nostrils */}
          <rect x="11" y="11" width="10" height="5" fill={p.secondary} />
          <rect x="12" y="12" width="8" height="3" fill={p.accent} />
          <rect x="13" y="13" width="1" height="1" fill={dark} />
          <rect x="18" y="13" width="1" height="1" fill={dark} />

          {/* Amber Dragon Eyes */}
          {renderEyes(11, 18, 10)}

          {/* Jade Claws with Gold Talons */}
          <rect x="9" y="24" width="5" height="3" fill={dark} />
          <rect x="10" y="24" width="3" height="2" fill="#fbbf24" />
          <rect x="18" y="24" width="5" height="3" fill={dark} />
          <rect x="19" y="24" width="3" height="2" fill="#fbbf24" />
        </g>
      );
    }

    // stage === "awakened" (Ancient Emerald Leviathan / Dragon King)
    return (
      <g>
        {/* Floating Emerald Spirit Flame Aura */}
        <rect x="2" y="2" width="2" height="2" fill={p.aura} />
        <rect x="28" y="2" width="2" height="2" fill={p.aura} />
        <rect x="0" y="13" width="2" height="2" fill="#fbbf24" />
        <rect x="30" y="13" width="2" height="2" fill="#fbbf24" />
        <rect x="15" y="0" width="2" height="2" fill={p.aura} />

        {/* Majestic Grand Jade Wings with Gold Filigree */}
        <rect x="0" y="5" width="9" height="17" fill={dark} />
        <rect x="1" y="6" width="7" height="15" fill={p.secondary} />
        <rect x="2" y="7" width="5" height="11" fill={p.accent} />
        <rect x="0" y="4" width="3" height="3" fill="#fbbf24" />
        <rect x="3" y="9" width="2" height="2" fill="#ffffff" />

        <rect x="23" y="5" width="9" height="17" fill={dark} />
        <rect x="24" y="6" width="7" height="15" fill={p.secondary} />
        <rect x="25" y="7" width="5" height="11" fill={p.accent} />
        <rect x="29" y="4" width="3" height="3" fill="#fbbf24" />
        <rect x="27" y="9" width="2" height="2" fill="#ffffff" />

        {/* Crown Horns (Triple Golden Spire) */}
        <rect x="4" y="0" width="5" height="10" fill={dark} />
        <rect x="5" y="1" width="3" height="8" fill="#fbbf24" />
        <rect x="6" y="0" width="1" height="2" fill="#ffffff" />

        <rect x="23" y="0" width="5" height="10" fill={dark} />
        <rect x="24" y="1" width="3" height="8" fill="#fbbf24" />
        <rect x="25" y="0" width="1" height="2" fill="#ffffff" />

        {/* Central Dragon Crest */}
        <rect x="14" y="3" width="4" height="5" fill={dark} />
        <rect x="15" y="4" width="2" height="3" fill="#fbbf24" />

        {/* Head & Body */}
        <rect x="7" y="6" width="18" height="18" fill={dark} />
        <rect x="8" y="7" width="16" height="16" fill={p.primary} />

        {/* Golden Dragon Rune Crest */}
        <rect x="13" y="7" width="6" height="2" fill="#fbbf24" />
        <rect x="15" y="6" width="2" height="1" fill="#ffffff" />

        {/* Ancient Scale Ribs & Glowing Core */}
        <rect x="10" y="15" width="12" height="8" fill="#fbbf24" />
        <rect x="11" y="16" width="10" height="6" fill="#fef08a" />
        <rect x="13" y="17" width="6" height="4" fill="#34d399" />
        <rect x="14" y="18" width="4" height="2" fill="#ffffff" />

        {/* Sharp Dragon Snout */}
        <rect x="10" y="11" width="12" height="5" fill={p.secondary} />
        <rect x="11" y="12" width="10" height="3" fill={p.accent} />
        <rect x="12" y="13" width="1" height="1" fill={dark} />
        <rect x="19" y="13" width="1" height="1" fill={dark} />

        {/* Piercing Amber Dragon Eyes */}
        {renderEyes(10, 19, 10)}

        {/* Mythic Golden Talons */}
        <rect x="8" y="24" width="6" height="3" fill={dark} />
        <rect x="9" y="24" width="4" height="2" fill="#fbbf24" />
        <rect x="18" y="24" width="6" height="3" fill={dark} />
        <rect x="19" y="24" width="4" height="2" fill="#fbbf24" />
      </g>
    );
  };

  // Sleepy zZz overlay
  const renderSleepyZzz = () => {
    if (mood !== "sleepy") return null;
    return (
      <g className={animate ? "animate-pulse" : ""}>
        <text x="24" y="8" fill="#60a5fa" fontSize="6" fontWeight="bold" fontFamily="monospace">
          Z
        </text>
        <text x="28" y="5" fill="#93c5fd" fontSize="4" fontWeight="bold" fontFamily="monospace">
          z
        </text>
      </g>
    );
  };

  const renderSpeciesSvg = () => {
    switch (speciesId) {
      case "fox":
        return renderFox();
      case "kitty":
        return renderKitty();
      case "shiba":
        return renderShiba();
      case "owl":
        return renderOwl();
      case "dragon":
        return renderDragon();
      default:
        return renderFox();
    }
  };

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`select-none transition-transform duration-300 ${
        animate && mood === "ecstatic" ? "animate-bounce" : ""
      } ${className}`}
      style={{ shapeRendering: "crispEdges" }}
    >
      {renderSpeciesSvg()}
      {renderSleepyZzz()}
    </svg>
  );
};

export default PixelPetSvg;

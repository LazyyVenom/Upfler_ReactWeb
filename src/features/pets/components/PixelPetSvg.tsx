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
 * FULL BODY SIDE-PROFILE VIEW (Strict integer coordinates, shapeRendering="crispEdges")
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

  // Single / 3-4 side-profile eye renderer based on mood
  const renderSideEye = (x: number, y: number) => {
    switch (mood) {
      case "sleepy":
        return (
          <g>
            <rect x={x} y={y + 1} width="3" height="1" fill={dark} />
          </g>
        );
      case "hungry":
        return (
          <g>
            <rect x={x} y={y} width="3" height="3" fill={dark} />
            <rect x={x} y={y} width="2" height="2" fill={p.eye} />
            <rect x={x} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
      case "ecstatic":
        return (
          <g>
            {/* Sparkle star eye */}
            <rect x={x} y={y} width="3" height="1" fill={dark} />
            <rect x={x - 1} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={x + 3} y={y + 1} width="1" height="1" fill={dark} />
            {/* Cheek blush */}
            <rect x={x - 1} y={y + 3} width="3" height="1" fill="#f43f5e" opacity="0.8" />
          </g>
        );
      case "content":
      default:
        return (
          <g>
            <rect x={x} y={y} width="3" height="3" fill={dark} />
            <rect x={x} y={y} width="2" height="2" fill={p.eye} />
            <rect x={x} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
    }
  };

  // 1. KITSUNE FOX (Full Body Side View)
  const renderFox = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Big Puffy Baby Tail (Back) */}
          <rect x="2" y="11" width="7" height="8" fill={dark} />
          <rect x="3" y="12" width="5" height="6" fill={p.primary} />
          <rect x="2" y="11" width="3" height="3" fill={p.light} />

          {/* Baby Fox Ears (Side profile: front & back ear) */}
          <rect x="13" y="3" width="4" height="6" fill={dark} />
          <rect x="14" y="4" width="2" height="4" fill={p.secondary} />
          <rect x="17" y="2" width="5" height="7" fill={dark} />
          <rect x="18" y="3" width="3" height="5" fill={p.primary} />
          <rect x="19" y="4" width="1" height="3" fill={p.light} />

          {/* Baby Body (Torso) */}
          <rect x="7" y="13" width="12" height="9" fill={dark} />
          <rect x="8" y="14" width="10" height="7" fill={p.primary} />
          <rect x="10" y="16" width="6" height="5" fill={p.light} />

          {/* Baby Head & Snout */}
          <rect x="14" y="7" width="11" height="10" fill={dark} />
          <rect x="15" y="8" width="9" height="8" fill={p.primary} />

          {/* Pointed Muzzle */}
          <rect x="23" y="11" width="5" height="5" fill={dark} />
          <rect x="23" y="12" width="4" height="3" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(19, 10)}

          {/* 4 Stubby Baby Paws */}
          {/* Back Left (shadow) */}
          <rect x="8" y="20" width="3" height="5" fill={p.secondary} />
          {/* Back Right */}
          <rect x="9" y="21" width="3" height="5" fill={dark} />
          <rect x="10" y="22" width="2" height="4" fill={p.light} />
          {/* Front Left (shadow) */}
          <rect x="16" y="20" width="3" height="5" fill={p.secondary} />
          {/* Front Right */}
          <rect x="18" y="21" width="3" height="5" fill={dark} />
          <rect x="19" y="22" width="2" height="4" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Dual Sweeping Tails (Back) */}
          <rect x="0" y="7" width="7" height="12" fill={dark} />
          <rect x="1" y="8" width="5" height="10" fill={p.primary} />
          <rect x="0" y="7" width="3" height="4" fill={p.light} />

          <rect x="3" y="5" width="6" height="10" fill={dark} />
          <rect x="4" y="6" width="4" height="8" fill={p.secondary} />
          <rect x="3" y="5" width="2" height="3" fill={p.light} />

          {/* Sharp Fox Ears */}
          <rect x="15" y="2" width="4" height="7" fill={dark} />
          <rect x="16" y="3" width="2" height="5" fill={p.secondary} />
          <rect x="19" y="1" width="5" height="8" fill={dark} />
          <rect x="20" y="2" width="3" height="6" fill={p.primary} />
          <rect x="21" y="3" width="1" height="4" fill={p.light} />

          {/* Slender Muscular Body */}
          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          {/* White Chest Mane Ruff */}
          <rect x="16" y="12" width="6" height="7" fill={p.light} />

          {/* Head & Sleek Muzzle */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />

          {/* Pointed Muzzle with Black Nose */}
          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(20, 8)}

          {/* Four Athletic Legs */}
          {/* Hind Left (shadow) */}
          <rect x="7" y="18" width="3" height="8" fill={p.secondary} />
          {/* Hind Right */}
          <rect x="9" y="19" width="3" height="7" fill={dark} />
          <rect x="10" y="20" width="2" height="6" fill={p.primary} />
          <rect x="10" y="25" width="2" height="1" fill={dark} />
          {/* Fore Left (shadow) */}
          <rect x="17" y="18" width="3" height="8" fill={p.secondary} />
          {/* Fore Right */}
          <rect x="19" y="19" width="3" height="7" fill={dark} />
          <rect x="20" y="20" width="2" height="6" fill={p.primary} />
          <rect x="20" y="25" width="2" height="1" fill={dark} />
        </g>
      );
    }

    // stage === "awakened" (Nine-Tailed Celestial Kitsune Side View)
    return (
      <g>
        {/* Floating Cyan Spirit Flame Orbs */}
        <rect x="1" y="2" width="2" height="2" fill={p.aura} />
        <rect x="12" y="0" width="2" height="2" fill={p.aura} />
        <rect x="30" y="4" width="2" height="2" fill={p.aura} />
        <rect x="4" y="23" width="2" height="2" fill={p.aura} />

        {/* 9 Sweeping Celestial Tails Fan (Back) */}
        <rect x="0" y="3" width="8" height="16" fill={dark} />
        <rect x="1" y="4" width="6" height="14" fill={p.secondary} />
        <rect x="0" y="3" width="4" height="4" fill={p.aura} />

        <rect x="4" y="1" width="7" height="14" fill={dark} />
        <rect x="5" y="2" width="5" height="12" fill={p.primary} />
        <rect x="4" y="1" width="3" height="3" fill={p.aura} />

        {/* Mythic Horned Kitsune Ears */}
        <rect x="16" y="1" width="4" height="7" fill={dark} />
        <rect x="17" y="2" width="2" height="5" fill={p.aura} />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />
        <rect x="21" y="1" width="3" height="2" fill={p.aura} />
        <rect x="22" y="3" width="1" height="3" fill={p.light} />

        {/* Noble Celestial Body */}
        <rect x="7" y="11" width="15" height="10" fill={dark} />
        <rect x="8" y="12" width="13" height="8" fill={p.primary} />

        {/* Spirit Mane Ruff */}
        <rect x="16" y="10" width="7" height="9" fill={p.light} />
        <rect x="18" y="12" width="4" height="6" fill={p.aura} />

        {/* Head & Celestial Mark */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="22" y="5" width="2" height="2" fill={p.aura} />

        {/* Muzzle */}
        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {/* Glowing Cyan Eye */}
        {renderSideEye(21, 7)}

        {/* 4 Majestic Spirit Paws */}
        {/* Hind Left (shadow) */}
        <rect x="7" y="18" width="3" height="8" fill={p.secondary} />
        {/* Hind Right */}
        <rect x="9" y="19" width="3" height="7" fill={dark} />
        <rect x="10" y="20" width="2" height="6" fill={p.primary} />
        <rect x="10" y="24" width="2" height="2" fill={p.aura} />
        {/* Fore Left (shadow) */}
        <rect x="18" y="18" width="3" height="8" fill={p.secondary} />
        {/* Fore Right */}
        <rect x="20" y="19" width="3" height="7" fill={dark} />
        <rect x="21" y="20" width="2" height="6" fill={p.primary} />
        <rect x="21" y="24" width="2" height="2" fill={p.aura} />
      </g>
    );
  };

  // 2. CYBER KITTY (Full Body Side View)
  const renderKitty = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Kitten Upright Tail */}
          <rect x="3" y="11" width="4" height="9" fill={dark} />
          <rect x="4" y="12" width="2" height="7" fill={p.primary} />

          {/* Kitten Ears (Side view) */}
          <rect x="15" y="4" width="4" height="6" fill={dark} />
          <rect x="16" y="5" width="2" height="4" fill={p.secondary} />
          <rect x="19" y="3" width="4" height="6" fill={dark} />
          <rect x="20" y="4" width="2" height="4" fill={p.primary} />

          {/* Body */}
          <rect x="7" y="13" width="12" height="9" fill={dark} />
          <rect x="8" y="14" width="10" height="7" fill={p.primary} />

          {/* Head */}
          <rect x="14" y="7" width="11" height="9" fill={dark} />
          <rect x="15" y="8" width="9" height="7" fill={p.primary} />

          {/* Muzzle & Whiskers */}
          <rect x="23" y="11" width="4" height="4" fill={dark} />
          <rect x="23" y="11" width="3" height="3" fill={p.light} />
          <rect x="26" y="11" width="1" height="1" fill="#f43f5e" />

          {/* Collar & Green Bell */}
          <rect x="17" y="15" width="4" height="2" fill={p.secondary} />
          <rect x="19" y="16" width="2" height="2" fill="#22c55e" />

          {/* Eye */}
          {renderSideEye(19, 9)}

          {/* 4 Baby Paws */}
          <rect x="8" y="21" width="3" height="5" fill={dark} />
          <rect x="9" y="22" width="2" height="4" fill={p.light} />
          <rect x="17" y="21" width="3" height="5" fill={dark} />
          <rect x="18" y="22" width="2" height="4" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Cyber Antenna Tail with Neon Tip */}
          <rect x="2" y="8" width="5" height="12" fill={dark} />
          <rect x="3" y="9" width="3" height="10" fill={p.secondary} />
          <rect x="3" y="7" width="2" height="3" fill="#22c55e" />

          {/* Cyber Pointy Ears */}
          <rect x="15" y="3" width="4" height="6" fill={dark} />
          <rect x="16" y="4" width="2" height="4" fill="#22c55e" />
          <rect x="19" y="2" width="4" height="7" fill={dark} />
          <rect x="20" y="3" width="2" height="5" fill={p.primary} />

          {/* Sleek Feline Body */}
          <rect x="7" y="13" width="14" height="8" fill={dark} />
          <rect x="8" y="14" width="12" height="6" fill={p.primary} />
          <rect x="10" y="15" width="4" height="1" fill="#22c55e" />

          {/* Head & Cyber Visor Wrap */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />
          <rect x="19" y="8" width="7" height="3" fill="#22c55e" opacity="0.9" />
          <rect x="20" y="9" width="5" height="1" fill="#86efac" />

          {/* Muzzle */}
          <rect x="24" y="11" width="4" height="4" fill={dark} />
          <rect x="24" y="12" width="3" height="2" fill={p.light} />

          {/* 4 Paws with Neon Soles */}
          <rect x="8" y="19" width="3" height="7" fill={dark} />
          <rect x="9" y="20" width="2" height="5" fill={p.primary} />
          <rect x="9" y="24" width="2" height="2" fill="#22c55e" />
          <rect x="18" y="19" width="3" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="5" fill={p.primary} />
          <rect x="19" y="24" width="2" height="2" fill="#22c55e" />
        </g>
      );
    }

    // Awakened (Cyberpunk Panther Side View)
    return (
      <g>
        {/* Holographic Pulse Particles */}
        <rect x="1" y="5" width="2" height="2" fill={p.aura} />
        <rect x="29" y="1" width="2" height="2" fill="#22c55e" />

        {/* Dual Laser Blade Tails */}
        <rect x="1" y="5" width="6" height="14" fill={dark} />
        <rect x="2" y="6" width="4" height="12" fill={p.secondary} />
        <rect x="2" y="4" width="3" height="3" fill="#22c55e" />

        {/* Armored Cyber Ears */}
        <rect x="15" y="1" width="5" height="7" fill={dark} />
        <rect x="16" y="2" width="3" height="5" fill="#22c55e" />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />

        {/* Powerful Stealth Panther Body */}
        <rect x="6" y="11" width="16" height="9" fill={dark} />
        <rect x="7" y="12" width="14" height="7" fill={p.primary} />

        {/* Glowing Spine Circuit Lines */}
        <rect x="8" y="12" width="10" height="2" fill="#22c55e" />
        <rect x="12" y="14" width="4" height="1" fill="#86efac" />

        {/* Carbon Fiber Head */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />

        {/* Twin Cyber Laser Optics */}
        {renderSideEye(21, 7)}

        {/* Muzzle */}
        <rect x="25" y="9" width="5" height="4" fill={dark} />
        <rect x="25" y="10" width="4" height="2" fill="#22c55e" />

        {/* 4 Armored Claws */}
        <rect x="7" y="18" width="4" height="8" fill={dark} />
        <rect x="8" y="19" width="2" height="6" fill={p.primary} />
        <rect x="8" y="24" width="2" height="2" fill="#22c55e" />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="6" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill="#22c55e" />
      </g>
    );
  };

  // 3. PIXEL SHIBA (Full Body Side View)
  const renderShiba = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Curled Donut Tail (Back) */}
          <rect x="2" y="10" width="6" height="6" fill={dark} />
          <rect x="3" y="11" width="4" height="4" fill={p.primary} />
          <rect x="4" y="12" width="2" height="2" fill={p.light} />

          {/* Folded Puppy Ear */}
          <rect x="16" y="4" width="5" height="5" fill={dark} />
          <rect x="17" y="5" width="3" height="3" fill={p.secondary} />
          <rect x="19" y="3" width="5" height="6" fill={dark} />
          <rect x="20" y="4" width="3" height="4" fill={p.primary} />

          {/* Chunky Body */}
          <rect x="7" y="12" width="13" height="10" fill={dark} />
          <rect x="8" y="13" width="11" height="8" fill={p.primary} />
          <rect x="10" y="16" width="7" height="5" fill={p.light} />

          {/* Head */}
          <rect x="14" y="7" width="11" height="10" fill={dark} />
          <rect x="15" y="8" width="9" height="8" fill={p.primary} />

          {/* White Brow Dot */}
          <rect x="19" y="8" width="2" height="1" fill={p.light} />

          {/* Muzzle */}
          <rect x="23" y="11" width="5" height="5" fill={dark} />
          <rect x="23" y="12" width="4" height="3" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(19, 10)}

          {/* 4 Stubby Paws */}
          <rect x="8" y="21" width="3" height="5" fill={dark} />
          <rect x="9" y="22" width="2" height="4" fill={p.light} />
          <rect x="17" y="21" width="3" height="5" fill={dark} />
          <rect x="18" y="22" width="2" height="4" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Proud Curled Tail (Back) */}
          <rect x="2" y="7" width="7" height="8" fill={dark} />
          <rect x="3" y="8" width="5" height="6" fill={p.primary} />
          <rect x="4" y="9" width="3" height="3" fill={p.light} />

          {/* Perked Ears */}
          <rect x="15" y="2" width="4" height="6" fill={dark} />
          <rect x="16" y="3" width="2" height="4" fill={p.secondary} />
          <rect x="19" y="1" width="5" height="7" fill={dark} />
          <rect x="20" y="2" width="3" height="5" fill={p.primary} />

          {/* Sturdy Body */}
          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          {/* Red Adventurer Bandana Knot */}
          <rect x="15" y="12" width="7" height="4" fill="#ef4444" />
          <rect x="13" y="14" width="3" height="4" fill="#dc2626" />

          {/* Head */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />

          {/* White Brow Dot */}
          <rect x="20" y="7" width="2" height="1" fill={p.light} />

          {/* White Muzzle */}
          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(20, 8)}

          {/* 4 White-Socked Legs */}
          <rect x="8" y="19" width="3" height="7" fill={dark} />
          <rect x="9" y="20" width="2" height="4" fill={p.primary} />
          <rect x="9" y="24" width="2" height="2" fill={p.light} />
          <rect x="18" y="19" width="3" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="4" fill={p.primary} />
          <rect x="19" y="24" width="2" height="2" fill={p.light} />
        </g>
      );
    }

    // Awakened (Armored Guardian Shiba Side View)
    return (
      <g>
        {/* Golden Halo Sparkles */}
        <rect x="19" y="0" width="3" height="2" fill="#fbbf24" />
        <rect x="20" y="0" width="1" height="1" fill="#ffffff" />

        {/* Armored Golden Curled Tail */}
        <rect x="1" y="6" width="8" height="9" fill={dark} />
        <rect x="2" y="7" width="6" height="7" fill={p.primary} />
        <rect x="3" y="8" width="4" height="4" fill="#fbbf24" />

        {/* Flowing Red Hero Capelet */}
        <rect x="8" y="13" width="6" height="7" fill="#ef4444" />
        <rect x="6" y="15" width="4" height="6" fill="#dc2626" />

        {/* Gold Battle Helmet Ears */}
        <rect x="15" y="1" width="5" height="7" fill={dark} />
        <rect x="16" y="2" width="3" height="5" fill="#fbbf24" />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill="#fbbf24" />

        {/* Armored Guardian Body */}
        <rect x="8" y="11" width="14" height="9" fill={dark} />
        <rect x="9" y="12" width="12" height="7" fill={p.primary} />

        {/* Golden Shoulder Guard & Chestplate */}
        <rect x="16" y="11" width="6" height="7" fill="#fbbf24" />
        <rect x="18" y="13" width="3" height="4" fill="#fef08a" />

        {/* Head */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="20" y="6" width="2" height="1" fill="#ffffff" />

        {/* Muzzle */}
        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {/* Eye */}
        {renderSideEye(21, 7)}

        {/* 4 Golden Boots on Paws */}
        <rect x="8" y="18" width="4" height="8" fill={dark} />
        <rect x="9" y="19" width="2" height="5" fill={p.primary} />
        <rect x="9" y="24" width="2" height="2" fill="#fbbf24" />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="5" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill="#fbbf24" />
      </g>
    );
  };

  // 4. ASTRAL OWL (Full Body Side View)
  const renderOwl = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Owlet Body */}
          <rect x="8" y="8" width="14" height="15" fill={dark} />
          <rect x="9" y="9" width="12" height="13" fill={p.primary} />

          {/* Ear Tufts */}
          <rect x="16" y="5" width="4" height="4" fill={dark} />
          <rect x="17" y="6" width="2" height="2" fill={p.accent} />

          {/* Folded Side Wing */}
          <rect x="8" y="12" width="6" height="9" fill={dark} />
          <rect x="9" y="13" width="4" height="7" fill={p.secondary} />

          {/* Starlight Feather Chest */}
          <rect x="14" y="13" width="7" height="8" fill={p.light} />

          {/* Beak */}
          <rect x="22" y="12" width="4" height="3" fill="#f59e0b" />

          {/* Giant Side Eye */}
          {renderSideEye(17, 10)}

          {/* Tiny Talons */}
          <rect x="11" y="23" width="4" height="3" fill="#f59e0b" />
          <rect x="17" y="23" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Perched Scholar Owl Body */}
          <rect x="8" y="7" width="14" height="16" fill={dark} />
          <rect x="9" y="8" width="12" height="14" fill={p.primary} />

          {/* Horned Feather Tuft */}
          <rect x="15" y="3" width="5" height="6" fill={dark} />
          <rect x="16" y="4" width="3" height="4" fill={p.accent} />

          {/* Layered Scholar Wing (Side) */}
          <rect x="6" y="10" width="7" height="12" fill={dark} />
          <rect x="7" y="11" width="5" height="10" fill={p.secondary} />
          <rect x="8" y="13" width="3" height="6" fill={p.accent} />

          {/* Starlight Feather Chest */}
          <rect x="14" y="12" width="7" height="9" fill={p.light} />

          {/* Scholar Spectacle Monocle on Eye */}
          <rect x="16" y="8" width="6" height="6" fill="#fbbf24" opacity="0.4" />
          <rect x="16" y="8" width="6" height="1" fill="#fbbf24" />

          {/* Beak */}
          <rect x="22" y="11" width="5" height="4" fill="#f59e0b" />

          {/* Eye */}
          {renderSideEye(18, 9)}

          {/* Sharp Talons */}
          <rect x="11" y="23" width="4" height="3" fill="#f59e0b" />
          <rect x="18" y="23" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    // Awakened (Cosmic Arch-Owl Side View)
    return (
      <g>
        {/* Orbiting Stardust */}
        <rect x="1" y="3" width="2" height="2" fill="#ffffff" />
        <rect x="29" y="2" width="2" height="2" fill={p.accent} />

        {/* Grand Sweeping Cosmic Wing Spread */}
        <rect x="1" y="6" width="10" height="16" fill={dark} />
        <rect x="2" y="7" width="8" height="14" fill={p.secondary} />
        <rect x="3" y="9" width="5" height="8" fill={p.accent} />
        <rect x="4" y="11" width="2" height="2" fill="#ffffff" />

        {/* Body */}
        <rect x="9" y="6" width="14" height="17" fill={dark} />
        <rect x="10" y="7" width="12" height="15" fill={p.primary} />

        {/* Triple Crown Feathers */}
        <rect x="15" y="1" width="5" height="7" fill={dark} />
        <rect x="16" y="2" width="3" height="5" fill={p.accent} />

        {/* Cosmic Third Eye */}
        <rect x="20" y="6" width="2" height="2" fill="#fbbf24" />

        {/* Starlight Nebula Chest */}
        <rect x="15" y="12" width="8" height="9" fill={p.light} />
        <rect x="17" y="14" width="4" height="5" fill={p.accent} />

        {/* Powerful Beak */}
        <rect x="23" y="10" width="5" height="4" fill="#f59e0b" />

        {/* Golden Cosmic Eye */}
        {renderSideEye(19, 8)}

        {/* Golden Talons */}
        <rect x="11" y="23" width="4" height="3" fill="#f59e0b" />
        <rect x="19" y="23" width="4" height="3" fill="#f59e0b" />
      </g>
    );
  };

  // 5. EMERALD JADE DRAGON (Full Body Side View)
  const renderDragon = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Cracked Ancient Eggshell on Rear */}
          <rect x="4" y="12" width="12" height="12" fill={dark} />
          <rect x="5" y="13" width="10" height="10" fill="#f8fafc" />
          <rect x="6" y="14" width="8" height="4" fill="#e2e8f0" />
          <rect x="8" y="18" width="2" height="2" fill="#fbbf24" />

          {/* Emerald Horns */}
          <rect x="14" y="3" width="4" height="6" fill={dark} />
          <rect x="15" y="4" width="2" height="4" fill="#fbbf24" />
          <rect x="18" y="2" width="4" height="6" fill={dark} />
          <rect x="19" y="3" width="2" height="4" fill="#fbbf24" />

          {/* Baby Jade Dragon Head & Body */}
          <rect x="10" y="7" width="12" height="13" fill={dark} />
          <rect x="11" y="8" width="10" height="11" fill={p.primary} />

          {/* Tiny Green Wing Nub */}
          <rect x="8" y="9" width="4" height="5" fill={dark} />
          <rect x="9" y="10" width="2" height="3" fill={p.secondary} />

          {/* Snout with Nostril */}
          <rect x="20" y="11" width="6" height="5" fill={dark} />
          <rect x="20" y="12" width="5" height="3" fill={p.accent} />
          <rect x="23" y="13" width="1" height="1" fill={dark} />

          {/* Amber Dragon Eye */}
          {renderSideEye(16, 9)}

          {/* Front Claws */}
          <rect x="16" y="20" width="4" height="5" fill={dark} />
          <rect x="17" y="21" width="2" height="4" fill="#fbbf24" />

          {/* Tiny Smoke Puff */}
          <rect x="27" y="9" width="2" height="2" fill={p.aura} opacity="0.9" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Spiked Jade Tail with Golden Barb (Back) */}
          <rect x="0" y="8" width="7" height="11" fill={dark} />
          <rect x="1" y="9" width="5" height="9" fill={p.primary} />
          <rect x="0" y="7" width="3" height="3" fill="#fbbf24" />
          <rect x="3" y="11" width="2" height="2" fill={p.accent} />

          {/* Emerald Bat Wings Arching Up */}
          <rect x="6" y="1" width="8" height="12" fill={dark} />
          <rect x="7" y="2" width="6" height="10" fill={p.secondary} />
          <rect x="8" y="3" width="4" height="7" fill={p.accent} />
          <rect x="6" y="1" width="2" height="2" fill="#fbbf24" />

          {/* Curved Horns */}
          <rect x="15" y="1" width="4" height="7" fill={dark} />
          <rect x="16" y="2" width="2" height="5" fill="#fbbf24" />
          <rect x="19" y="0" width="4" height="7" fill={dark} />
          <rect x="20" y="1" width="2" height="5" fill="#fbbf24" />

          {/* Quadruped Dragon Torso */}
          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          {/* Golden Chest Scale Armor */}
          <rect x="14" y="13" width="7" height="6" fill="#fbbf24" />
          <rect x="15" y="14" width="5" height="4" fill="#fef08a" />

          {/* Dragon Head */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />

          {/* Snout with Horned Chin */}
          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.accent} />
          <rect x="27" y="11" width="1" height="1" fill={dark} />

          {/* Amber Dragon Eye */}
          {renderSideEye(20, 8)}

          {/* 4 Clawed Dragon Legs */}
          {/* Hind Left (shadow) */}
          <rect x="7" y="18" width="4" height="8" fill={p.secondary} />
          {/* Hind Right */}
          <rect x="9" y="19" width="4" height="7" fill={dark} />
          <rect x="10" y="20" width="2" height="5" fill={p.primary} />
          <rect x="10" y="24" width="3" height="2" fill="#fbbf24" />
          {/* Fore Left (shadow) */}
          <rect x="17" y="18" width="4" height="8" fill={p.secondary} />
          {/* Fore Right */}
          <rect x="19" y="19" width="4" height="7" fill={dark} />
          <rect x="20" y="20" width="2" height="5" fill={p.primary} />
          <rect x="20" y="24" width="3" height="2" fill="#fbbf24" />
        </g>
      );
    }

    // stage === "awakened" (Ancient Emerald Leviathan Side View)
    return (
      <g>
        {/* Floating Emerald Spirit Flame Orbs */}
        <rect x="1" y="1" width="2" height="2" fill={p.aura} />
        <rect x="14" y="0" width="2" height="2" fill="#fbbf24" />
        <rect x="30" y="2" width="2" height="2" fill={p.aura} />

        {/* Serpentine Spiked Tail with Golden Flame Blade (Back) */}
        <rect x="0" y="4" width="8" height="15" fill={dark} />
        <rect x="1" y="5" width="6" height="13" fill={p.primary} />
        <rect x="0" y="3" width="4" height="4" fill="#fbbf24" />
        <rect x="2" y="8" width="3" height="3" fill={p.accent} />

        {/* Massive Majestic Spreading Jade Wings with Gold Filigree */}
        <rect x="5" y="0" width="10" height="15" fill={dark} />
        <rect x="6" y="1" width="8" height="13" fill={p.secondary} />
        <rect x="7" y="2" width="6" height="9" fill={p.accent} />
        <rect x="5" y="0" width="3" height="3" fill="#fbbf24" />
        <rect x="9" y="4" width="2" height="2" fill="#ffffff" />

        {/* Triple Golden Crown Spires */}
        <rect x="15" y="0" width="4" height="7" fill={dark} />
        <rect x="16" y="1" width="2" height="5" fill="#fbbf24" />
        <rect x="19" y="0" width="5" height="8" fill={dark} />
        <rect x="20" y="1" width="3" height="6" fill="#fbbf24" />
        <rect x="21" y="0" width="1" height="2" fill="#ffffff" />

        {/* Colossal Dragon Body */}
        <rect x="8" y="10" width="15" height="10" fill={dark} />
        <rect x="9" y="11" width="13" height="8" fill={p.primary} />

        {/* Radiant Golden Rune Core Chestplate */}
        <rect x="15" y="11" width="8" height="8" fill="#fbbf24" />
        <rect x="16" y="12" width="6" height="6" fill="#fef08a" />
        <rect x="18" y="13" width="3" height="3" fill="#34d399" />

        {/* Dragon Head */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />

        {/* Powerful Snout & Chin Spikes */}
        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.accent} />
        <rect x="28" y="10" width="1" height="1" fill={dark} />

        {/* Piercing Amber Dragon Eye */}
        {renderSideEye(21, 7)}

        {/* 4 Mythic Claws with Golden Talons */}
        {/* Hind Left (shadow) */}
        <rect x="8" y="18" width="4" height="8" fill={p.secondary} />
        {/* Hind Right */}
        <rect x="10" y="19" width="4" height="7" fill={dark} />
        <rect x="11" y="20" width="2" height="5" fill={p.primary} />
        <rect x="11" y="24" width="3" height="2" fill="#fbbf24" />
        {/* Fore Left (shadow) */}
        <rect x="18" y="18" width="4" height="8" fill={p.secondary} />
        {/* Fore Right */}
        <rect x="20" y="19" width="4" height="7" fill={dark} />
        <rect x="21" y="20" width="2" height="5" fill={p.primary} />
        <rect x="21" y="24" width="3" height="2" fill="#fbbf24" />
      </g>
    );
  };

  // Sleepy zZz overlay
  const renderSleepyZzz = () => {
    if (mood !== "sleepy") return null;
    return (
      <g className={animate ? "animate-pulse" : ""}>
        <text x="24" y="6" fill="#60a5fa" fontSize="5" fontWeight="bold" fontFamily="monospace">
          Z
        </text>
        <text x="28" y="3" fill="#93c5fd" fontSize="3.5" fontWeight="bold" fontFamily="monospace">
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

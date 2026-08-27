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
 * STRICT INTEGER COORDINATES (shapeRendering="crispEdges")
 * STATIC / NO BOUNCE JITTER (Crisp Pixel Art Standard)
 */
export const PixelPetSvg: React.FC<PixelPetSvgProps> = ({
  speciesId,
  stage,
  mood = "content",
  size = 96,
  className = "",
}) => {
  const config = PET_SPECIES_CATALOG[speciesId] || PET_SPECIES_CATALOG.fox;
  const p = config.palette;
  const dark = p.dark;

  // Render eye based on mood for side-profile
  const renderSideEye = (x: number, y: number, eyeColor: string = p.eye) => {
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
            <rect x={x} y={y} width="2" height="2" fill={eyeColor} />
            <rect x={x} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
      case "ecstatic":
        return (
          <g>
            <rect x={x} y={y} width="3" height="1" fill={dark} />
            <rect x={x - 1} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={x + 3} y={y + 1} width="1" height="1" fill={dark} />
            <rect x={x - 1} y={y + 3} width="3" height="1" fill="#f43f5e" opacity="0.8" />
          </g>
        );
      case "content":
      default:
        return (
          <g>
            <rect x={x} y={y} width="3" height="3" fill={dark} />
            <rect x={x} y={y} width="2" height="2" fill={eyeColor} />
            <rect x={x} y={y} width="1" height="1" fill="#ffffff" />
          </g>
        );
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 1. KITSUNE FOX (Mystic Shinto Spirit Fox & Celestial Kitsunebi Flames)
  // ════════════════════════════════════════════════════════════════════════════
  const renderFox = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Fluffy Curled Baby Tail wrapping forward */}
          <rect x="2" y="12" width="7" height="9" fill={dark} />
          <rect x="3" y="13" width="5" height="7" fill={p.primary} />
          <rect x="2" y="12" width="4" height="4" fill={p.light} />

          {/* Pointed Fox Ears with White Inner Tuft */}
          <rect x="13" y="3" width="4" height="6" fill={dark} />
          <rect x="14" y="4" width="2" height="4" fill={p.secondary} />
          <rect x="18" y="2" width="5" height="7" fill={dark} />
          <rect x="19" y="3" width="3" height="5" fill={p.primary} />
          <rect x="20" y="4" width="1" height="3" fill={p.light} />

          {/* Slender Baby Fox Body */}
          <rect x="8" y="13" width="11" height="9" fill={dark} />
          <rect x="9" y="14" width="9" height="7" fill={p.primary} />
          <rect x="11" y="16" width="5" height="5" fill={p.light} />

          {/* Sacred Crimson Shinto Neck Ribbon with Gold Bead */}
          <rect x="14" y="14" width="6" height="2" fill="#ef4444" />
          <rect x="19" y="15" width="2" height="2" fill="#fbbf24" />
          <rect x="15" y="16" width="2" height="3" fill="#ef4444" />

          {/* Fox Head & Slender Snout */}
          <rect x="14" y="7" width="11" height="9" fill={dark} />
          <rect x="15" y="8" width="9" height="7" fill={p.primary} />

          {/* Pointed Muzzle with Black Nose Tip */}
          <rect x="23" y="11" width="5" height="4" fill={dark} />
          <rect x="23" y="12" width="4" height="2" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {/* Celestial Blue Eye */}
          {renderSideEye(19, 9, "#38bdf8")}

          {/* 4 Paws */}
          <rect x="9" y="21" width="3" height="5" fill={dark} />
          <rect x="10" y="22" width="2" height="4" fill={p.light} />
          <rect x="16" y="21" width="3" height="5" fill={dark} />
          <rect x="17" y="22" width="2" height="4" fill={p.light} />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Floating Cyan Spirit Flame Orbs (Kitsunebi) */}
          <rect x="1" y="4" width="2" height="2" fill={p.aura} />
          <rect x="6" y="1" width="2" height="2" fill={p.aura} />

          {/* Dual Wispy Spirit Tails Arching Up */}
          <rect x="0" y="6" width="7" height="13" fill={dark} />
          <rect x="1" y="7" width="5" height="11" fill={p.primary} />
          <rect x="0" y="6" width="4" height="4" fill={p.light} />
          <rect x="1" y="4" width="2" height="2" fill={p.aura} />

          <rect x="4" y="4" width="6" height="11" fill={dark} />
          <rect x="5" y="5" width="4" height="9" fill={p.secondary} />
          <rect x="4" y="4" width="3" height="3" fill={p.light} />

          {/* Alert Fox Ears */}
          <rect x="15" y="2" width="4" height="7" fill={dark} />
          <rect x="16" y="3" width="2" height="5" fill={p.secondary} />
          <rect x="19" y="1" width="5" height="8" fill={dark} />
          <rect x="20" y="2" width="3" height="6" fill={p.primary} />
          <rect x="21" y="3" width="1" height="4" fill={p.light} />

          {/* Athletic Slender Torso */}
          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          {/* White Chest Mane & Shinto Sacred Rope (Shimenawa) */}
          <rect x="16" y="12" width="6" height="7" fill={p.light} />
          <rect x="15" y="13" width="6" height="2" fill="#ef4444" />
          <rect x="18" y="15" width="3" height="3" fill="#ffffff" />
          <rect x="19" y="15" width="1" height="3" fill="#fbbf24" />

          {/* Head with Red Kumadori Spirit Mask Eye Markings */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />
          <rect x="19" y="6" width="3" height="2" fill="#ef4444" />
          <rect x="23" y="8" width="1" height="2" fill="#ef4444" />

          {/* Sleek Muzzle */}
          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(20, 8, "#38bdf8")}

          {/* 4 Athletic Fox Legs */}
          <rect x="8" y="19" width="3" height="7" fill={dark} />
          <rect x="9" y="20" width="2" height="5" fill={p.primary} />
          <rect x="9" y="24" width="2" height="2" fill={p.light} />
          <rect x="18" y="19" width="3" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="5" fill={p.primary} />
          <rect x="19" y="24" width="2" height="2" fill={p.light} />
        </g>
      );
    }

    // Awakened (Celestial 9-Tailed Deity Kitsune)
    return (
      <g>
        {/* Floating Will-o'-the-Wisp Spirit Flames */}
        <rect x="0" y="1" width="3" height="3" fill={p.aura} />
        <rect x="1" y="2" width="1" height="1" fill="#ffffff" />
        <rect x="12" y="0" width="2" height="2" fill={p.aura} />
        <rect x="30" y="3" width="3" height="3" fill={p.aura} />
        <rect x="31" y="4" width="1" height="1" fill="#ffffff" />

        {/* 9 Sweeping Celestial Spirit Tails Fan */}
        <rect x="0" y="3" width="9" height="17" fill={dark} />
        <rect x="1" y="4" width="7" height="15" fill={p.secondary} />
        <rect x="0" y="3" width="5" height="5" fill={p.aura} />
        <rect x="1" y="4" width="2" height="2" fill="#ffffff" />

        <rect x="4" y="1" width="8" height="15" fill={dark} />
        <rect x="5" y="2" width="6" height="13" fill={p.primary} />
        <rect x="4" y="1" width="4" height="4" fill={p.aura} />

        {/* Mythic Horned Fox Ears with Gold Runes */}
        <rect x="16" y="0" width="4" height="7" fill={dark} />
        <rect x="17" y="1" width="2" height="5" fill={p.aura} />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />
        <rect x="22" y="0" width="2" height="2" fill="#fbbf24" />

        {/* Noble Celestial Body */}
        <rect x="8" y="11" width="14" height="10" fill={dark} />
        <rect x="9" y="12" width="12" height="8" fill={p.primary} />

        {/* Floating Magatama Sacred Necklace & Ethereal Ruff */}
        <rect x="16" y="10" width="7" height="9" fill={p.light} />
        <rect x="17" y="12" width="2" height="3" fill="#38bdf8" />
        <rect x="19" y="14" width="2" height="3" fill="#38bdf8" />
        <rect x="16" y="14" width="1" height="1" fill="#fbbf24" />

        {/* Head & Crimson Deity Forehead Crest */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="22" y="4" width="3" height="3" fill="#ef4444" />
        <rect x="23" y="5" width="1" height="1" fill="#fbbf24" />

        {/* Muzzle */}
        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {/* Glowing Spirit Eye */}
        {renderSideEye(21, 7, "#38bdf8")}

        {/* 4 Glowing Spirit Paws */}
        <rect x="8" y="18" width="4" height="8" fill={dark} />
        <rect x="9" y="19" width="2" height="5" fill={p.primary} />
        <rect x="9" y="24" width="2" height="2" fill={p.aura} />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="5" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill={p.aura} />
      </g>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 2. CYBER KITTY (Cyberpunk / Neo-Tokyo Synthwave Robotic Feline)
  // ════════════════════════════════════════════════════════════════════════════
  const renderKitty = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Segmented LED Antenna Tail */}
          <rect x="2" y="9" width="5" height="11" fill={dark} />
          <rect x="3" y="10" width="3" height="9" fill={p.secondary} />
          <rect x="2" y="8" width="3" height="3" fill="#22c55e" />
          <rect x="3" y="9" width="1" height="1" fill="#86efac" />

          {/* Triangular Cat Ears with Neon Inner Antenna */}
          <rect x="15" y="3" width="4" height="6" fill={dark} />
          <rect x="16" y="4" width="2" height="4" fill="#22c55e" />
          <rect x="19" y="2" width="4" height="6" fill={dark} />
          <rect x="20" y="3" width="2" height="4" fill={p.primary} />

          {/* Metallic Cat Body */}
          <rect x="7" y="13" width="12" height="9" fill={dark} />
          <rect x="8" y="14" width="10" height="7" fill={p.primary} />

          {/* Chest Power Core Battery Icon */}
          <rect x="11" y="16" width="4" height="3" fill="#09090b" />
          <rect x="12" y="17" width="2" height="1" fill="#22c55e" />

          {/* Head & Arcade Screen Face */}
          <rect x="14" y="7" width="11" height="9" fill={dark} />
          <rect x="15" y="8" width="9" height="7" fill={p.secondary} />
          <rect x="17" y="9" width="7" height="5" fill="#09090b" />

          {/* Glowing Green Digital Pixel Eye */}
          <rect x="19" y="10" width="3" height="3" fill="#22c55e" />
          <rect x="20" y="11" width="1" height="1" fill="#86efac" />

          {/* Pink Nose & Whiskers */}
          <rect x="24" y="12" width="3" height="2" fill={p.light} />
          <rect x="26" y="12" width="1" height="1" fill="#f43f5e" />

          {/* 4 Chrome Paws */}
          <rect x="8" y="21" width="3" height="5" fill={dark} />
          <rect x="9" y="22" width="2" height="4" fill="#86efac" />
          <rect x="17" y="21" width="3" height="5" fill={dark} />
          <rect x="18" y="22" width="2" height="4" fill="#86efac" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Dual Laser Antenna Tails */}
          <rect x="1" y="6" width="6" height="14" fill={dark} />
          <rect x="2" y="7" width="4" height="12" fill={p.secondary} />
          <rect x="1" y="5" width="3" height="3" fill="#22c55e" />
          <rect x="3" y="4" width="4" height="10" fill={dark} />
          <rect x="4" y="5" width="2" height="8" fill="#22c55e" />

          {/* Sharp Cyber Cat Ears with Sensor Nodes */}
          <rect x="15" y="2" width="4" height="7" fill={dark} />
          <rect x="16" y="3" width="2" height="5" fill="#22c55e" />
          <rect x="19" y="1" width="5" height="8" fill={dark} />
          <rect x="20" y="2" width="3" height="6" fill={p.primary} />
          <rect x="21" y="1" width="1" height="2" fill="#86efac" />

          {/* Sleek Feline Body with Neon Circuit Spine */}
          <rect x="6" y="13" width="15" height="8" fill={dark} />
          <rect x="7" y="14" width="13" height="6" fill={p.primary} />
          <rect x="8" y="14" width="10" height="1" fill="#22c55e" />
          <rect x="10" y="16" width="4" height="2" fill="#86efac" />

          {/* Head & Holographic Visor Sunglasses Wrap */}
          <rect x="16" y="6" width="11" height="9" fill={dark} />
          <rect x="17" y="7" width="9" height="7" fill={p.primary} />

          {/* Neon Green AR Visor HUD */}
          <rect x="18" y="8" width="9" height="4" fill="#09090b" />
          <rect x="19" y="9" width="7" height="2" fill="#22c55e" />
          <rect x="20" y="9" width="4" height="1" fill="#86efac" />

          {/* Cyber Muzzle & Whiskers */}
          <rect x="25" y="11" width="4" height="3" fill={dark} />
          <rect x="25" y="12" width="3" height="1" fill="#c4b5fd" />

          {/* 4 High-Tech Booster Paws */}
          <rect x="7" y="19" width="4" height="7" fill={dark} />
          <rect x="8" y="20" width="2" height="5" fill={p.secondary} />
          <rect x="8" y="24" width="2" height="2" fill="#22c55e" />
          <rect x="18" y="19" width="4" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="5" fill={p.secondary} />
          <rect x="19" y="24" width="2" height="2" fill="#22c55e" />
        </g>
      );
    }

    // Awakened (Apex Mecha Panther / Neon Matrix Overlord)
    return (
      <g>
        {/* Floating Holographic Shoulder Drone / Data Wings */}
        <rect x="10" y="2" width="6" height="3" fill={dark} />
        <rect x="11" y="3" width="4" height="1" fill="#22c55e" />
        <rect x="14" y="0" width="2" height="2" fill="#a855f7" />
        <rect x="28" y="2" width="3" height="2" fill="#22c55e" />

        {/* Twin Plasma Blade Tails with Neon Emitters */}
        <rect x="0" y="4" width="7" height="15" fill={dark} />
        <rect x="1" y="5" width="5" height="13" fill={p.secondary} />
        <rect x="0" y="3" width="4" height="3" fill="#22c55e" />
        <rect x="1" y="4" width="2" height="1" fill="#ffffff" />

        <rect x="3" y="2" width="5" height="10" fill={dark} />
        <rect x="4" y="3" width="3" height="8" fill="#a855f7" />

        {/* Armored Cyber Cat Ears with Targeting HUD */}
        <rect x="15" y="0" width="5" height="8" fill={dark} />
        <rect x="16" y="1" width="3" height="6" fill="#22c55e" />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />
        <rect x="22" y="0" width="1" height="2" fill="#86efac" />

        {/* Heavy Stealth Panther Chassis */}
        <rect x="6" y="11" width="17" height="9" fill={dark} />
        <rect x="7" y="12" width="15" height="7" fill={p.primary} />

        {/* Glowing Matrix Circuit Stripes across Flank */}
        <rect x="8" y="12" width="12" height="2" fill="#22c55e" />
        <rect x="11" y="14" width="6" height="2" fill="#a855f7" />
        <rect x="14" y="16" width="3" height="2" fill="#86efac" />

        {/* Carbon Fiber Head */}
        <rect x="17" y="5" width="11" height="9" fill={dark} />
        <rect x="18" y="6" width="9" height="7" fill={p.primary} />

        {/* Twin Cyber Laser Optics Eye */}
        <rect x="19" y="7" width="8" height="4" fill="#09090b" />
        <rect x="20" y="8" width="6" height="2" fill="#22c55e" />
        <rect x="22" y="8" width="2" height="1" fill="#ffffff" />

        {/* Muzzle */}
        <rect x="26" y="10" width="5" height="4" fill={dark} />
        <rect x="26" y="11" width="4" height="2" fill="#22c55e" />

        {/* 4 Armored Plasma Claws */}
        <rect x="6" y="18" width="5" height="8" fill={dark} />
        <rect x="7" y="19" width="3" height="6" fill={p.primary} />
        <rect x="7" y="24" width="3" height="2" fill="#22c55e" />
        <rect x="19" y="18" width="5" height="8" fill={dark} />
        <rect x="20" y="19" width="3" height="6" fill={p.primary} />
        <rect x="20" y="24" width="3" height="2" fill="#22c55e" />
      </g>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 3. PIXEL SHIBA (Samurai / Loyal Adventurer Inu with Kasa Hat & Katana)
  // ════════════════════════════════════════════════════════════════════════════
  const renderShiba = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Tightly Curled Donut Tail on Rump */}
          <rect x="2" y="10" width="6" height="6" fill={dark} />
          <rect x="3" y="11" width="4" height="4" fill={p.primary} />
          <rect x="4" y="12" width="2" height="2" fill={p.light} />

          {/* Puppy Ears (One slightly flopped) */}
          <rect x="16" y="4" width="5" height="5" fill={dark} />
          <rect x="17" y="5" width="3" height="3" fill={p.secondary} />
          <rect x="20" y="3" width="5" height="6" fill={dark} />
          <rect x="21" y="4" width="3" height="4" fill={p.primary} />

          {/* Chunky Round Body */}
          <rect x="7" y="12" width="13" height="10" fill={dark} />
          <rect x="8" y="13" width="11" height="8" fill={p.primary} />
          <rect x="10" y="16" width="7" height="5" fill={p.light} />

          {/* Red Neckerchief Bandana with Bone Icon */}
          <rect x="14" y="13" width="6" height="3" fill="#ef4444" />
          <rect x="17" y="14" width="2" height="1" fill="#ffffff" />
          <rect x="13" y="15" width="2" height="3" fill="#dc2626" />

          {/* Head & Chubby Cheeks */}
          <rect x="14" y="7" width="11" height="10" fill={dark} />
          <rect x="15" y="8" width="9" height="8" fill={p.primary} />

          {/* Iconic White Brow Dot */}
          <rect x="19" y="8" width="2" height="1" fill={p.light} />

          {/* White Snout */}
          <rect x="23" y="11" width="5" height="5" fill={dark} />
          <rect x="23" y="12" width="4" height="3" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(19, 10, "#451a03")}

          {/* 4 Stubby White-Socked Paws */}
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
          {/* Proud Curled Fluffy Tail */}
          <rect x="1" y="7" width="7" height="8" fill={dark} />
          <rect x="2" y="8" width="5" height="6" fill={p.primary} />
          <rect x="3" y="9" width="3" height="3" fill={p.light} />

          {/* Wooden Katana Scabbard / Traveler Scroll on Back */}
          <rect x="4" y="9" width="7" height="2" fill="#78350f" transform="rotate(-30 7 10)" />
          <rect x="3" y="8" width="2" height="2" fill="#fbbf24" transform="rotate(-30 7 10)" />

          {/* Woven Bamboo Hat (Kasa) on Head */}
          <rect x="13" y="1" width="14" height="4" fill={dark} />
          <rect x="14" y="2" width="12" height="2" fill="#d97706" />
          <rect x="17" y="0" width="6" height="2" fill="#b45309" />

          {/* Ears poking under hat */}
          <rect x="15" y="4" width="3" height="4" fill={dark} />
          <rect x="16" y="5" width="1" height="2" fill={p.secondary} />
          <rect x="22" y="3" width="3" height="4" fill={dark} />
          <rect x="23" y="4" width="1" height="2" fill={p.primary} />

          {/* Sturdy Body */}
          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          {/* Flowing Red Ronin Scarf with flutter tails */}
          <rect x="15" y="12" width="7" height="4" fill="#ef4444" />
          <rect x="11" y="14" width="5" height="3" fill="#dc2626" />
          <rect x="8" y="16" width="3" height="3" fill="#ef4444" />

          {/* Head & Brow Dot */}
          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />
          <rect x="20" y="7" width="2" height="1" fill={p.light} />

          {/* White Snout */}
          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {/* Eye */}
          {renderSideEye(20, 8, "#451a03")}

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

    // Awakened (Shogun / Divine Guardian Samurai Shiba)
    return (
      <g>
        {/* Radiant Golden Sun / War Banner Aura */}
        <rect x="18" y="0" width="4" height="2" fill="#fbbf24" />
        <rect x="19" y="0" width="2" height="1" fill="#ffffff" />
        <rect x="3" y="3" width="2" height="2" fill="#fbbf24" />

        {/* Golden Armored Curled Tail */}
        <rect x="0" y="6" width="8" height="9" fill={dark} />
        <rect x="1" y="7" width="6" height="7" fill={p.primary} />
        <rect x="2" y="8" width="4" height="4" fill="#fbbf24" />

        {/* Ornate Samurai Kabuto Helmet with Golden Horns (Kuwagata) */}
        <rect x="14" y="0" width="14" height="6" fill={dark} />
        <rect x="15" y="1" width="12" height="4" fill="#b91c1c" />
        {/* Golden Kuwagata Crest Spikes */}
        <rect x="19" y="0" width="4" height="2" fill="#fbbf24" />
        <rect x="17" y="1" width="2" height="2" fill="#fbbf24" />
        <rect x="23" y="1" width="2" height="2" fill="#fbbf24" />

        {/* Samurai Shoulder Sode Armor & Crimson Capelet */}
        <rect x="13" y="10" width="6" height="7" fill="#fbbf24" />
        <rect x="14" y="12" width="4" height="4" fill="#fef08a" />
        <rect x="6" y="13" width="6" height="8" fill="#b91c1c" />
        <rect x="4" y="16" width="4" height="6" fill="#ef4444" />

        {/* Armored Guardian Body */}
        <rect x="8" y="11" width="14" height="9" fill={dark} />
        <rect x="9" y="12" width="12" height="7" fill={p.primary} />

        {/* Head */}
        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="20" y="6" width="2" height="1" fill="#ffffff" />

        {/* White Muzzle */}
        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {/* Eye */}
        {renderSideEye(21, 7, "#451a03")}

        {/* 4 Golden Armored Greaves on Paws */}
        <rect x="8" y="18" width="4" height="8" fill={dark} />
        <rect x="9" y="19" width="2" height="5" fill={p.primary} />
        <rect x="9" y="24" width="2" height="2" fill="#fbbf24" />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="5" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill="#fbbf24" />
      </g>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 4. ASTRAL OWL (Cosmic Sage / Celestial Stargazer Bird on Branch/Rune Book)
  // ════════════════════════════════════════════════════════════════════════════
  const renderOwl = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Crystalline Perch Branch */}
          <rect x="4" y="24" width="24" height="3" fill={dark} />
          <rect x="5" y="25" width="22" height="1" fill="#38bdf8" />
          <rect x="8" y="25" width="3" height="2" fill="#0284c7" />

          {/* Round Fluffy Owlet Body */}
          <rect x="8" y="8" width="14" height="15" fill={dark} />
          <rect x="9" y="9" width="12" height="13" fill={p.primary} />

          {/* Ear Horn Tufts */}
          <rect x="15" y="5" width="4" height="4" fill={dark} />
          <rect x="16" y="6" width="2" height="2" fill={p.accent} />

          {/* Folded Side Wing */}
          <rect x="7" y="12" width="6" height="9" fill={dark} />
          <rect x="8" y="13" width="4" height="7" fill={p.secondary} />

          {/* Starlight Speckles on Down Chest */}
          <rect x="14" y="12" width="7" height="9" fill={p.light} />
          <rect x="16" y="14" width="1" height="1" fill="#38bdf8" />
          <rect x="18" y="16" width="1" height="1" fill="#38bdf8" />

          {/* Yellow Beak */}
          <rect x="22" y="11" width="4" height="3" fill="#f59e0b" />

          {/* Giant Starry Round Eye */}
          <rect x="16" y="9" width="5" height="5" fill={dark} />
          <rect x="17" y="10" width="3" height="3" fill="#fbbf24" />
          <rect x="18" y="10" width="1" height="1" fill="#ffffff" />

          {/* Golden Talons gripping branch */}
          <rect x="11" y="23" width="4" height="3" fill="#f59e0b" />
          <rect x="17" y="23" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Floating Mystic Rune Book Perch */}
          <rect x="4" y="23" width="24" height="5" fill={dark} />
          <rect x="5" y="24" width="22" height="3" fill="#1e1b4b" />
          <rect x="6" y="24" width="20" height="1" fill="#f8fafc" />
          <rect x="15" y="25" width="2" height="2" fill="#fbbf24" />

          {/* Perched Scholar Owl Body */}
          <rect x="8" y="6" width="14" height="17" fill={dark} />
          <rect x="9" y="7" width="12" height="15" fill={p.primary} />

          {/* Feathery Horned Scholar Tufts */}
          <rect x="14" y="2" width="5" height="6" fill={dark} />
          <rect x="15" y="3" width="3" height="4" fill={p.accent} />

          {/* Layered Astral Wing with Constellation Lines */}
          <rect x="5" y="9" width="8" height="13" fill={dark} />
          <rect x="6" y="10" width="6" height="11" fill={p.secondary} />
          <rect x="7" y="12" width="4" height="7" fill={p.accent} />
          <rect x="8" y="14" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="16" width="1" height="1" fill="#ffffff" />

          {/* Starry Nebula Chest */}
          <rect x="14" y="11" width="7" height="10" fill={p.light} />

          {/* Gold Scholar Monocle on Eye with Hanging Chain */}
          <rect x="15" y="7" width="7" height="7" fill="#fbbf24" opacity="0.3" />
          <rect x="15" y="7" width="7" height="1" fill="#fbbf24" />
          <rect x="15" y="13" width="7" height="1" fill="#fbbf24" />
          <rect x="14" y="12" width="1" height="6" fill="#fbbf24" />

          {/* Sharp Beak */}
          <rect x="22" y="10" width="5" height="4" fill="#f59e0b" />

          {/* Golden Eye */}
          {renderSideEye(17, 8, "#fbbf24")}

          {/* Sharp Talons */}
          <rect x="10" y="22" width="4" height="3" fill="#f59e0b" />
          <rect x="17" y="22" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    // Awakened (Cosmic Arch-Owl / Galaxy Weaver)
    return (
      <g>
        {/* Floating Crescent Moon & Orbiting Stardust Rings */}
        <rect x="18" y="0" width="4" height="4" fill="#fbbf24" />
        <rect x="19" y="0" width="3" height="3" fill="#0f172a" />
        <rect x="1" y="2" width="2" height="2" fill="#38bdf8" />
        <rect x="30" y="1" width="2" height="2" fill="#ffffff" />

        {/* Grand Sweeping Cosmic Galaxy Wings Spread Wide */}
        <rect x="0" y="5" width="11" height="17" fill={dark} />
        <rect x="1" y="6" width="9" height="15" fill={p.secondary} />
        <rect x="2" y="8" width="6" height="9" fill={p.accent} />
        <rect x="3" y="10" width="2" height="2" fill="#ffffff" />
        <rect x="5" y="13" width="2" height="2" fill="#38bdf8" />

        {/* Majestic Arch-Owl Body */}
        <rect x="9" y="5" width="14" height="18" fill={dark} />
        <rect x="10" y="6" width="12" height="16" fill={p.primary} />

        {/* Triple Crown Feathers */}
        <rect x="15" y="1" width="5" height="6" fill={dark} />
        <rect x="16" y="2" width="3" height="4" fill={p.accent} />

        {/* Cosmic Third Eye Gem */}
        <rect x="20" y="5" width="2" height="2" fill="#fbbf24" />
        <rect x="20" y="5" width="1" height="1" fill="#ffffff" />

        {/* Starlight Nebula Chest */}
        <rect x="15" y="11" width="8" height="10" fill={p.light} />
        <rect x="17" y="13" width="4" height="6" fill={p.accent} />

        {/* Beak */}
        <rect x="23" y="9" width="5" height="4" fill="#f59e0b" />

        {/* Radiant Star Eye */}
        {renderSideEye(19, 7, "#fbbf24")}

        {/* Crystal Perch & Golden Talons */}
        <rect x="5" y="24" width="22" height="3" fill="#38bdf8" />
        <rect x="11" y="22" width="4" height="3" fill="#f59e0b" />
        <rect x="19" y="22" width="4" height="3" fill="#f59e0b" />
      </g>
    );
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 5. SHENRON DRAGON (Dragon Ball Z Eastern Serpentine Dragon with Antlers, Whiskers & Dragon Balls)
  // ════════════════════════════════════════════════════════════════════════════
  const renderDragon = () => {
    if (stage === "baby") {
      return (
        <g>
          {/* Golden 4-Star Dragon Ball Orb in center */}
          <rect x="4" y="12" width="12" height="12" fill={dark} />
          <rect x="5" y="13" width="10" height="10" fill="#f59e0b" />
          <rect x="6" y="14" width="8" height="8" fill="#fbbf24" />
          {/* Red Stars in Dragon Ball */}
          <rect x="8" y="16" width="2" height="2" fill="#ef4444" />
          <rect x="11" y="16" width="2" height="2" fill="#ef4444" />
          <rect x="9" y="18" width="2" height="2" fill="#ef4444" />
          <rect x="10" y="19" width="1" height="1" fill="#ef4444" />

          {/* Serpentine Mini Shenron Coiling around Dragon Ball */}
          <rect x="1" y="8" width="7" height="14" fill={dark} />
          <rect x="2" y="9" width="5" height="12" fill={p.primary} />
          {/* Segmented Pale Yellow Underbelly */}
          <rect x="3" y="11" width="3" height="9" fill={p.light} />

          {/* Stag Horn Antlers on Head */}
          <rect x="14" y="2" width="4" height="6" fill={dark} />
          <rect x="15" y="3" width="2" height="4" fill="#b45309" />
          <rect x="17" y="1" width="4" height="6" fill={dark} />
          <rect x="18" y="2" width="2" height="4" fill="#b45309" />
          <rect x="19" y="1" width="2" height="2" fill="#fbbf24" />

          {/* Shenron Head */}
          <rect x="12" y="6" width="11" height="9" fill={dark} />
          <rect x="13" y="7" width="9" height="7" fill={p.primary} />

          {/* Green Dorsal Spines */}
          <rect x="1" y="8" width="2" height="3" fill="#047857" />
          <rect x="3" y="6" width="2" height="3" fill="#047857" />

          {/* Long Flowing Whiskers (Barbels) */}
          <rect x="22" y="11" width="6" height="4" fill={dark} />
          <rect x="22" y="12" width="5" height="2" fill={p.accent} />
          <rect x="26" y="13" width="4" height="1" fill="#4ade80" />
          <rect x="28" y="14" width="3" height="1" fill="#4ade80" />

          {/* Iconic Ruby Red Shenron Eye */}
          {renderSideEye(17, 8, "#ef4444")}

          {/* Baby Claws gripping Dragon Ball */}
          <rect x="15" y="16" width="3" height="4" fill={dark} />
          <rect x="16" y="17" width="2" height="3" fill="#fbbf24" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          {/* Floating 4-Star Golden Dragon Ball */}
          <rect x="1" y="2" width="6" height="6" fill={dark} />
          <rect x="2" y="3" width="4" height="4" fill="#f59e0b" />
          <rect x="3" y="4" width="2" height="2" fill="#ef4444" />
          <rect x="2" y="3" width="1" height="1" fill="#ffffff" />

          {/* S-Curved Serpentine Body of Shenron */}
          {/* Tail Coil (Back & Bottom) */}
          <rect x="0" y="14" width="10" height="10" fill={dark} />
          <rect x="1" y="15" width="8" height="8" fill={p.primary} />
          {/* Segmented Yellow Underbelly Ridge */}
          <rect x="2" y="16" width="6" height="4" fill={p.light} />
          <rect x="4" y="17" width="1" height="3" fill="#ca8a04" />
          <rect x="6" y="17" width="1" height="3" fill="#ca8a04" />

          {/* Mid-Body Serpentine Arch */}
          <rect x="6" y="8" width="9" height="10" fill={dark} />
          <rect x="7" y="9" width="7" height="8" fill={p.primary} />
          <rect x="8" y="10" width="5" height="5" fill={p.light} />

          {/* Dorsal Spine Fins running along back */}
          <rect x="0" y="13" width="3" height="3" fill="#052e16" />
          <rect x="4" y="7" width="3" height="3" fill="#052e16" />
          <rect x="8" y="6" width="3" height="3" fill="#052e16" />
          <rect x="12" y="5" width="3" height="3" fill="#052e16" />

          {/* Branching Stag Antlers (Iconic Shenron Horns) */}
          <rect x="14" y="0" width="4" height="7" fill={dark} />
          <rect x="15" y="1" width="2" height="5" fill="#b45309" />
          <rect x="17" y="0" width="5" height="8" fill={dark} />
          <rect x="18" y="1" width="3" height="6" fill="#d97706" />
          <rect x="19" y="0" width="2" height="2" fill="#fbbf24" />
          <rect x="21" y="2" width="2" height="2" fill="#fbbf24" />

          {/* Shenron Reptilian Head */}
          <rect x="14" y="6" width="12" height="9" fill={dark} />
          <rect x="15" y="7" width="10" height="7" fill={p.primary} />

          {/* Fierce Snout & Lower Jaw */}
          <rect x="23" y="9" width="7" height="6" fill={dark} />
          <rect x="23" y="10" width="6" height="4" fill={p.accent} />
          <rect x="28" y="11" width="1" height="1" fill={dark} />
          <rect x="25" y="13" width="2" height="2" fill="#ffffff" />

          {/* Long Flowing Whisker Barbels streaming forward & down */}
          <rect x="24" y="13" width="8" height="2" fill="#4ade80" />
          <rect x="29" y="14" width="3" height="5" fill="#4ade80" />
          <rect x="22" y="14" width="4" height="2" fill="#4ade80" />
          <rect x="20" y="15" width="3" height="4" fill="#4ade80" />

          {/* Fierce Piercing Ruby Red Shenron Eyes */}
          {renderSideEye(19, 8, "#ef4444")}

          {/* Front 4-Clawed Dragon Talons reaching out */}
          <rect x="14" y="18" width="5" height="7" fill={dark} />
          <rect x="15" y="19" width="3" height="5" fill={p.secondary} />
          <rect x="15" y="24" width="4" height="2" fill="#fbbf24" />
          <rect x="9" y="20" width="4" height="6" fill={dark} />
          <rect x="10" y="21" width="2" height="4" fill="#fbbf24" />
        </g>
      );
    }

    // Awakened (Super Divine Shenron / 7 Dragon Balls God)
    return (
      <g>
        {/* 7 Orbiting Glowing Dragon Balls */}
        {/* Ball 1 */}
        <rect x="1" y="2" width="4" height="4" fill="#f59e0b" />
        <rect x="2" y="3" width="2" height="2" fill="#ef4444" />
        {/* Ball 2 */}
        <rect x="8" y="0" width="4" height="4" fill="#f59e0b" />
        <rect x="9" y="1" width="2" height="2" fill="#ef4444" />
        {/* Ball 3 */}
        <rect x="15" y="0" width="4" height="4" fill="#f59e0b" />
        <rect x="16" y="1" width="2" height="2" fill="#ef4444" />
        {/* Ball 4 (Center 4-Star) */}
        <rect x="27" y="1" width="5" height="5" fill="#f59e0b" />
        <rect x="28" y="2" width="3" height="3" fill="#ef4444" />
        <rect x="29" y="3" width="1" height="1" fill="#ffffff" />
        {/* Ball 5 */}
        <rect x="29" y="9" width="3" height="3" fill="#f59e0b" />
        <rect x="30" y="10" width="1" height="1" fill="#ef4444" />
        {/* Ball 6 */}
        <rect x="0" y="10" width="3" height="3" fill="#f59e0b" />
        <rect x="1" y="11" width="1" height="1" fill="#ef4444" />
        {/* Ball 7 */}
        <rect x="0" y="22" width="4" height="4" fill="#f59e0b" />
        <rect x="1" y="23" width="2" height="2" fill="#ef4444" />

        {/* Colossal Serpentine S-Coils of Shenron */}
        {/* Tail Coil Loop */}
        <rect x="1" y="14" width="11" height="11" fill={dark} />
        <rect x="2" y="15" width="9" height="9" fill={p.primary} />
        {/* Segmented Gold Underbelly */}
        <rect x="4" y="17" width="6" height="5" fill="#fef08a" />
        <rect x="6" y="18" width="1" height="4" fill="#eab308" />
        <rect x="8" y="18" width="1" height="4" fill="#eab308" />

        {/* Serpentine Chest Arch */}
        <rect x="6" y="8" width="10" height="10" fill={dark} />
        <rect x="7" y="9" width="8" height="8" fill={p.primary} />
        <rect x="9" y="10" width="5" height="6" fill="#fef08a" />

        {/* Dorsal Jade Spine Fins */}
        <rect x="1" y="13" width="3" height="3" fill="#052e16" />
        <rect x="4" y="6" width="3" height="3" fill="#052e16" />
        <rect x="9" y="5" width="3" height="3" fill="#052e16" />
        <rect x="13" y="4" width="3" height="3" fill="#052e16" />

        {/* Grand Branching Golden Stag Antlers */}
        <rect x="14" y="0" width="4" height="7" fill={dark} />
        <rect x="15" y="1" width="2" height="5" fill="#fbbf24" />
        <rect x="17" y="0" width="5" height="8" fill={dark} />
        <rect x="18" y="1" width="3" height="6" fill="#fbbf24" />
        <rect x="19" y="0" width="2" height="2" fill="#ffffff" />
        <rect x="21" y="1" width="3" height="3" fill="#fbbf24" />

        {/* Mighty Shenron Head */}
        <rect x="15" y="5" width="12" height="10" fill={dark} />
        <rect x="16" y="6" width="10" height="8" fill={p.primary} />

        {/* Powerful Snout & Dragon Fangs */}
        <rect x="24" y="8" width="7" height="6" fill={dark} />
        <rect x="24" y="9" width="6" height="4" fill={p.accent} />
        <rect x="29" y="10" width="1" height="1" fill={dark} />
        <rect x="26" y="12" width="2" height="2" fill="#ffffff" />

        {/* Magnificent Flowing Whiskers (Barbels) */}
        <rect x="25" y="12" width="7" height="2" fill="#4ade80" />
        <rect x="29" y="14" width="3" height="6" fill="#4ade80" />
        <rect x="23" y="13" width="4" height="2" fill="#4ade80" />
        <rect x="21" y="14" width="3" height="6" fill="#4ade80" />
        <rect x="19" y="18" width="3" height="2" fill="#86efac" />

        {/* Blazing Red Shenron Dragon God Eyes */}
        {renderSideEye(20, 7, "#ef4444")}

        {/* 4 Majestic Golden Claws */}
        <rect x="15" y="17" width="5" height="8" fill={dark} />
        <rect x="16" y="18" width="3" height="6" fill={p.secondary} />
        <rect x="16" y="23" width="4" height="3" fill="#fbbf24" />
        <rect x="9" y="19" width="5" height="7" fill={dark} />
        <rect x="10" y="20" width="3" height="5" fill="#fbbf24" />
      </g>
    );
  };

  // Sleepy zZz overlay
  const renderSleepyZzz = () => {
    if (mood !== "sleepy") return null;
    return (
      <g>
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
      className={`select-none ${className}`}
      style={{ shapeRendering: "crispEdges" }}
    >
      {renderSpeciesSvg()}
      {renderSleepyZzz()}
    </svg>
  );
};

export default PixelPetSvg;

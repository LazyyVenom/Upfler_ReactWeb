import React from "react";
import type { ChestTier } from "../types/treasure";

interface ChestSvgProps {
  tier: ChestTier;
  state?: "closed" | "opening" | "open";
  size?: number;
  className?: string;
}

export const ChestSvg: React.FC<ChestSvgProps> = ({
  tier,
  state = "closed",
  size = 120,
  className = "",
}) => {
  const isOpen = state === "open";
  const isOpening = state === "opening";

  // Shared dimensions & pixel grid viewBox
  const viewBox = "0 0 120 120";

  if (tier === "wooden") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        className={`select-none transition-transform duration-300 drop-shadow-md ${className}`}
        shapeRendering="crispEdges"
      >
        {/* Ambient base shadow */}
        <ellipse cx="60" cy="108" rx="42" ry="7" fill="#000000" opacity="0.35" />

        {/* Loot beam if open */}
        {(isOpen || isOpening) && (
          <g className="animate-pulse">
            <polygon points="35,60 85,60 100,5 20,5" fill="#f59e0b" opacity="0.3" />
            <circle cx="60" cy="35" r="18" fill="#fde047" opacity="0.25" />
            <rect x="58" y="15" width="4" height="4" fill="#ffffff" />
            <rect x="42" y="28" width="3" height="3" fill="#ffffff" />
            <rect x="75" y="24" width="3" height="3" fill="#ffffff" />
          </g>
        )}

        {/* Chest Base (Planks & Studs) */}
        <g id="wooden-base">
          {/* Main box */}
          <rect x="22" y="60" width="76" height="42" fill="#78350f" />
          {/* Dark wooden shading */}
          <rect x="22" y="94" width="76" height="8" fill="#451a03" />
          <rect x="22" y="60" width="6" height="42" fill="#542307" />
          <rect x="92" y="60" width="6" height="42" fill="#451a03" />
          {/* Plank dividers */}
          <rect x="22" y="76" width="76" height="3" fill="#361503" />

          {/* Wooden highlights */}
          <rect x="28" y="63" width="64" height="3" fill="#92400e" />
          <rect x="28" y="79" width="64" height="3" fill="#92400e" />

          {/* Brass reinforcement bands */}
          <rect x="34" y="60" width="8" height="42" fill="#d97706" />
          <rect x="36" y="60" width="4" height="42" fill="#fbbf24" />
          <rect x="78" y="60" width="8" height="42" fill="#d97706" />
          <rect x="80" y="60" width="4" height="42" fill="#fbbf24" />

          {/* Brass studs */}
          <rect x="36" y="66" width="4" height="4" fill="#fef3c7" />
          <rect x="36" y="86" width="4" height="4" fill="#fef3c7" />
          <rect x="80" y="66" width="4" height="4" fill="#fef3c7" />
          <rect x="80" y="86" width="4" height="4" fill="#fef3c7" />

          {/* Lock clasp base */}
          <rect x="52" y="62" width="16" height="18" fill="#b45309" />
          <rect x="54" y="64" width="12" height="14" fill="#f59e0b" />
          <rect x="58" y="70" width="4" height="6" fill="#451a03" />
          <rect x="59" y="68" width="2" height="2" fill="#451a03" />
        </g>

        {/* Chest Lid */}
        {isOpen ? (
          // Lid fully tilted open
          <g id="wooden-lid-open" transform="translate(0, -18)">
            <polygon points="20,44 100,44 94,22 26,22" fill="#542307" />
            <rect x="26" y="24" width="68" height="4" fill="#78350f" />
            <rect x="34" y="22" width="8" height="22" fill="#b45309" />
            <rect x="78" y="22" width="8" height="22" fill="#b45309" />
          </g>
        ) : isOpening ? (
          // Lid slightly ajar with light leaking
          <g id="wooden-lid-ajar" transform="translate(0, -8)">
            <rect x="18" y="44" width="84" height="18" rx="2" fill="#92400e" />
            <rect x="18" y="42" width="84" height="4" fill="#b45309" />
            <rect x="24" y="38" width="72" height="6" fill="#78350f" />
            <rect x="34" y="38" width="8" height="24" fill="#f59e0b" />
            <rect x="78" y="38" width="8" height="24" fill="#f59e0b" />
            {/* Lock latch */}
            <rect x="54" y="52" width="12" height="12" fill="#fbbf24" />
          </g>
        ) : (
          // Lid closed
          <g id="wooden-lid-closed">
            <rect x="18" y="46" width="84" height="18" rx="2" fill="#92400e" />
            <rect x="20" y="44" width="80" height="4" fill="#b45309" />
            <rect x="26" y="40" width="68" height="6" fill="#78350f" />
            <rect x="30" y="38" width="60" height="3" fill="#a16207" />

            {/* Lid brass bands */}
            <rect x="34" y="38" width="8" height="26" fill="#d97706" />
            <rect x="36" y="38" width="4" height="26" fill="#fbbf24" />
            <rect x="78" y="38" width="8" height="26" fill="#d97706" />
            <rect x="80" y="38" width="4" height="26" fill="#fbbf24" />

            {/* Studs */}
            <rect x="36" y="48" width="4" height="4" fill="#fef3c7" />
            <rect x="80" y="48" width="4" height="4" fill="#fef3c7" />

            {/* Lock hasp hanging down */}
            <rect x="54" y="52" width="12" height="14" fill="#f59e0b" />
            <rect x="56" y="54" width="8" height="10" fill="#fbbf24" />
            <rect x="58" y="58" width="4" height="4" fill="#78350f" />
          </g>
        )}
      </svg>
    );
  }

  if (tier === "iron") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        className={`select-none transition-transform duration-300 drop-shadow-md ${className}`}
        shapeRendering="crispEdges"
      >
        {/* Ambient base shadow */}
        <ellipse cx="60" cy="108" rx="42" ry="7" fill="#000000" opacity="0.4" />

        {/* Loot beam if open */}
        {(isOpen || isOpening) && (
          <g className="animate-pulse">
            <polygon points="35,60 85,60 102,5 18,5" fill="#06b6d4" opacity="0.3" />
            <circle cx="60" cy="35" r="20" fill="#22d3ee" opacity="0.25" />
            <rect x="58" y="12" width="4" height="4" fill="#ffffff" />
            <rect x="40" y="24" width="4" height="4" fill="#a5f3fc" />
            <rect x="76" y="22" width="4" height="4" fill="#a5f3fc" />
          </g>
        )}

        {/* Iron Chest Base */}
        <g id="iron-base">
          {/* Main steel box */}
          <rect x="22" y="60" width="76" height="42" fill="#334155" />
          {/* Dark steel base bevel */}
          <rect x="22" y="94" width="76" height="8" fill="#0f172a" />
          <rect x="22" y="60" width="6" height="42" fill="#1e293b" />
          <rect x="92" y="60" width="6" height="42" fill="#0f172a" />

          {/* Steel panel highlight */}
          <rect x="28" y="64" width="64" height="3" fill="#64748b" />
          <rect x="28" y="80" width="64" height="3" fill="#475569" />

          {/* Cyan Mana Rune Insets */}
          <rect x="46" y="74" width="28" height="2" fill="#0891b2" />
          <rect x="50" y="76" width="20" height="2" fill="#22d3ee" />
          <rect x="54" y="78" width="12" height="2" fill="#cffafe" />

          {/* Chrome Iron Bands */}
          <rect x="34" y="60" width="8" height="42" fill="#64748b" />
          <rect x="36" y="60" width="4" height="42" fill="#94a3b8" />
          <rect x="78" y="60" width="8" height="42" fill="#64748b" />
          <rect x="80" y="60" width="4" height="42" fill="#94a3b8" />

          {/* Rivets */}
          <rect x="36" y="66" width="4" height="4" fill="#e2e8f0" />
          <rect x="36" y="86" width="4" height="4" fill="#e2e8f0" />
          <rect x="80" y="66" width="4" height="4" fill="#e2e8f0" />
          <rect x="80" y="86" width="4" height="4" fill="#e2e8f0" />

          {/* Cyan Mana Crystal Lock */}
          <rect x="52" y="62" width="16" height="18" fill="#1e293b" />
          <rect x="54" y="64" width="12" height="14" fill="#0891b2" />
          <rect x="56" y="66" width="8" height="10" fill="#06b6d4" />
          <rect x="58" y="68" width="4" height="6" fill="#cffafe" />
        </g>

        {/* Iron Chest Lid */}
        {isOpen ? (
          <g id="iron-lid-open" transform="translate(0, -18)">
            <polygon points="20,44 100,44 94,20 26,20" fill="#1e293b" />
            <rect x="26" y="22" width="68" height="4" fill="#475569" />
            <rect x="34" y="20" width="8" height="24" fill="#64748b" />
            <rect x="78" y="20" width="8" height="24" fill="#64748b" />
          </g>
        ) : isOpening ? (
          <g id="iron-lid-ajar" transform="translate(0, -8)">
            <rect x="18" y="44" width="84" height="18" rx="2" fill="#475569" />
            <rect x="18" y="42" width="84" height="4" fill="#64748b" />
            <rect x="24" y="38" width="72" height="6" fill="#334155" />
            <rect x="34" y="38" width="8" height="24" fill="#94a3b8" />
            <rect x="78" y="38" width="8" height="24" fill="#94a3b8" />
            {/* Latch */}
            <rect x="54" y="52" width="12" height="12" fill="#22d3ee" />
          </g>
        ) : (
          <g id="iron-lid-closed">
            <rect x="18" y="46" width="84" height="18" rx="2" fill="#475569" />
            <rect x="20" y="44" width="80" height="4" fill="#64748b" />
            <rect x="26" y="40" width="68" height="6" fill="#334155" />
            <rect x="30" y="38" width="60" height="3" fill="#64748b" />

            {/* Lid Chrome Bands */}
            <rect x="34" y="38" width="8" height="26" fill="#64748b" />
            <rect x="36" y="38" width="4" height="26" fill="#cbd5e1" />
            <rect x="78" y="38" width="8" height="26" fill="#64748b" />
            <rect x="80" y="38" width="4" height="26" fill="#cbd5e1" />

            {/* Rivets */}
            <rect x="36" y="48" width="4" height="4" fill="#f8fafc" />
            <rect x="80" y="48" width="4" height="4" fill="#f8fafc" />

            {/* Glowing Mana Core Lock */}
            <rect x="54" y="52" width="12" height="14" fill="#0e7490" />
            <rect x="56" y="54" width="8" height="10" fill="#22d3ee" />
            <rect x="58" y="56" width="4" height="6" fill="#cffafe" />
          </g>
        )}
      </svg>
    );
  }

  // Tier Gold Chest
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      className={`select-none transition-transform duration-300 drop-shadow-lg ${className}`}
      shapeRendering="crispEdges"
    >
      {/* Ambient base shadow */}
      <ellipse cx="60" cy="108" rx="44" ry="8" fill="#000000" opacity="0.45" />

      {/* Celestial rays and sparks if open */}
      {(isOpen || isOpening) && (
        <g className="animate-pulse">
          <polygon points="30,60 90,60 110,2 10,2" fill="#eab308" opacity="0.35" />
          <circle cx="60" cy="30" r="24" fill="#fef08a" opacity="0.4" />
          {/* Sparkling golden glints */}
          <polygon points="60,8 63,16 71,19 63,22 60,30 57,22 49,19 57,16" fill="#ffffff" />
          <polygon points="36,20 38,24 42,26 38,28 36,32 34,28 30,26 34,24" fill="#ffffff" />
          <polygon points="84,18 86,22 90,24 86,26 84,30 82,26 78,24 82,22" fill="#ffffff" />
        </g>
      )}

      {/* Gold Chest Base */}
      <g id="gold-base">
        {/* Main box in rich royal purple velvet backing */}
        <rect x="22" y="60" width="76" height="42" fill="#4c1d95" />
        <rect x="22" y="94" width="76" height="8" fill="#2e1065" />
        <rect x="22" y="60" width="6" height="42" fill="#3b0764" />
        <rect x="92" y="60" width="6" height="42" fill="#2e1065" />

        {/* 24k Gold Bevel Framing */}
        <rect x="26" y="62" width="68" height="4" fill="#eab308" />
        <rect x="26" y="92" width="68" height="4" fill="#ca8a04" />
        <rect x="26" y="64" width="4" height="30" fill="#eab308" />
        <rect x="90" y="64" width="4" height="30" fill="#a16207" />

        {/* Purple Gem Insets on corners */}
        <rect x="28" y="68" width="4" height="4" fill="#a855f7" />
        <rect x="88" y="68" width="4" height="4" fill="#a855f7" />
        <rect x="28" y="84" width="4" height="4" fill="#a855f7" />
        <rect x="88" y="84" width="4" height="4" fill="#a855f7" />

        {/* Radiant Gold Filigree Bands */}
        <rect x="34" y="60" width="10" height="42" fill="#ca8a04" />
        <rect x="36" y="60" width="6" height="42" fill="#fde047" />
        <rect x="76" y="60" width="10" height="42" fill="#ca8a04" />
        <rect x="78" y="60" width="6" height="42" fill="#fde047" />

        {/* Diamond Studs */}
        <rect x="37" y="66" width="4" height="4" fill="#ffffff" />
        <rect x="37" y="86" width="4" height="4" fill="#ffffff" />
        <rect x="79" y="66" width="4" height="4" fill="#ffffff" />
        <rect x="79" y="86" width="4" height="4" fill="#ffffff" />

        {/* Royal Crown Crest & Ruby Lock */}
        <rect x="50" y="62" width="20" height="20" fill="#ca8a04" />
        <rect x="52" y="64" width="16" height="16" fill="#fbbf24" />
        {/* Crown crown shape */}
        <polygon points="54,68 56,66 58,68 60,65 62,68 64,66 66,68 66,74 54,74" fill="#eab308" />
        {/* Ruby gem center */}
        <rect x="58" y="70" width="4" height="6" fill="#ef4444" />
        <rect x="59" y="71" width="2" height="2" fill="#ffffff" />
      </g>

      {/* Gold Chest Lid */}
      {isOpen ? (
        <g id="gold-lid-open" transform="translate(0, -20)">
          <polygon points="18,44 102,44 96,18 24,18" fill="#3b0764" />
          <rect x="24" y="20" width="72" height="4" fill="#eab308" />
          <rect x="34" y="18" width="10" height="26" fill="#ca8a04" />
          <rect x="36" y="18" width="6" height="26" fill="#fde047" />
          <rect x="76" y="18" width="10" height="26" fill="#ca8a04" />
          <rect x="78" y="18" width="6" height="26" fill="#fde047" />
        </g>
      ) : isOpening ? (
        <g id="gold-lid-ajar" transform="translate(0, -10)">
          <rect x="16" y="44" width="88" height="20" rx="2" fill="#eab308" />
          <rect x="18" y="42" width="84" height="4" fill="#fde047" />
          <rect x="24" y="36" width="72" height="8" fill="#ca8a04" />
          <rect x="34" y="36" width="10" height="28" fill="#fef08a" />
          <rect x="76" y="36" width="10" height="28" fill="#fef08a" />
          {/* Crown lock latch */}
          <rect x="52" y="52" width="16" height="14" fill="#fbbf24" />
        </g>
      ) : (
        <g id="gold-lid-closed">
          {/* Domed Royal Lid */}
          <rect x="16" y="46" width="88" height="18" rx="2" fill="#eab308" />
          <rect x="18" y="44" width="84" height="4" fill="#fef08a" />
          <rect x="24" y="38" width="72" height="8" fill="#ca8a04" />
          <rect x="28" y="34" width="64" height="6" fill="#a16207" />
          <rect x="32" y="32" width="56" height="3" fill="#fde047" />

          {/* Gold Filigree Bands */}
          <rect x="34" y="32" width="10" height="32" fill="#ca8a04" />
          <rect x="36" y="32" width="6" height="32" fill="#fde047" />
          <rect x="76" y="32" width="10" height="32" fill="#ca8a04" />
          <rect x="78" y="32" width="6" height="32" fill="#fde047" />

          {/* Brilliant Crown Lock Hasp */}
          <rect x="52" y="50" width="16" height="16" fill="#ca8a04" />
          <rect x="54" y="52" width="12" height="12" fill="#fde047" />
          <polygon points="56,54 58,52 60,54 62,52 64,54 64,58 56,58" fill="#ca8a04" />
          <rect x="59" y="56" width="2" height="4" fill="#ef4444" />
          <rect x="59" y="57" width="1" height="1" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};

export default ChestSvg;

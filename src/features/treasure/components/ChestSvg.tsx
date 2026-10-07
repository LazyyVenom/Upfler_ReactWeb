import React from "react";
import type { ChestTierApi } from "../types/treasure";

interface ChestSvgProps {
  tier: ChestTierApi;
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

  const viewBox = "0 0 120 120";

  const lidTransform = isOpen
    ? "translate(0, -20) rotate(-16 24 56)"
    : isOpening
    ? "translate(0, -8) rotate(-8 24 56)"
    : "translate(0, 0) rotate(0 24 56)";

  if (tier === "WOODEN") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        className={`select-none drop-shadow-md ${className}`}
        shapeRendering="crispEdges"
      >
        <ellipse cx="60" cy="106" rx="42" ry="7" fill="#000000" opacity="0.35" />

        {(isOpen || isOpening) && (
          <g className="transition-opacity duration-300">
            <ellipse
              cx="60"
              cy="52"
              rx="30"
              ry="12"
              fill="#f59e0b"
              opacity={isOpen ? "0.2" : "0.1"}
            />
          </g>
        )}

        {(isOpen || isOpening) && (
          <g id="wooden-cavity">
            <rect x="26" y="46" width="68" height="14" fill="#291102" />
            <rect x="28" y="48" width="64" height="10" fill="#1b0a01" />
            <rect x="24" y="56" width="72" height="2" fill="#542307" />
          </g>
        )}

        <g id="wooden-base">
          <rect x="22" y="58" width="76" height="42" fill="#78350f" />
          <rect x="22" y="92" width="76" height="8" fill="#451a03" />
          <rect x="22" y="58" width="6" height="42" fill="#542307" />
          <rect x="92" y="58" width="6" height="42" fill="#451a03" />
          <rect x="22" y="74" width="76" height="3" fill="#361503" />

          <rect x="28" y="61" width="64" height="3" fill="#92400e" />
          <rect x="28" y="77" width="64" height="3" fill="#92400e" />

          <rect x="34" y="58" width="8" height="42" fill="#d97706" />
          <rect x="36" y="58" width="4" height="42" fill="#fbbf24" />
          <rect x="78" y="58" width="8" height="42" fill="#d97706" />
          <rect x="80" y="58" width="4" height="42" fill="#fbbf24" />

          <rect x="36" y="64" width="4" height="4" fill="#fef3c7" />
          <rect x="36" y="84" width="4" height="4" fill="#fef3c7" />
          <rect x="80" y="64" width="4" height="4" fill="#fef3c7" />
          <rect x="80" y="84" width="4" height="4" fill="#fef3c7" />

          <rect x="52" y="60" width="16" height="18" fill="#b45309" />
          <rect x="54" y="62" width="12" height="14" fill="#f59e0b" />
          <rect x="58" y="68" width="4" height="6" fill="#451a03" />
          <rect x="59" y="66" width="2" height="2" fill="#451a03" />
        </g>

        <g id="wooden-lid" transform={lidTransform} className="transition-transform duration-300 ease-out">
          <rect x="18" y="44" width="84" height="16" fill="#92400e" />
          <rect x="20" y="42" width="80" height="4" fill="#b45309" />
          <rect x="26" y="38" width="68" height="6" fill="#78350f" />
          <rect x="30" y="36" width="60" height="3" fill="#a16207" />

          <rect x="34" y="36" width="8" height="24" fill="#d97706" />
          <rect x="36" y="36" width="4" height="24" fill="#fbbf24" />
          <rect x="78" y="36" width="8" height="24" fill="#d97706" />
          <rect x="80" y="36" width="4" height="24" fill="#fbbf24" />

          <rect x="36" y="46" width="4" height="4" fill="#fef3c7" />
          <rect x="80" y="46" width="4" height="4" fill="#fef3c7" />

          <rect x="54" y="50" width="12" height="14" fill="#f59e0b" />
          <rect x="56" y="52" width="8" height="10" fill="#fbbf24" />
          <rect x="58" y="56" width="4" height="4" fill="#78350f" />
        </g>
      </svg>
    );
  }

  if (tier === "IRON") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        className={`select-none drop-shadow-md ${className}`}
        shapeRendering="crispEdges"
      >
        <ellipse cx="60" cy="106" rx="42" ry="7" fill="#000000" opacity="0.4" />

        {(isOpen || isOpening) && (
          <g className="transition-opacity duration-300">
            <ellipse
              cx="60"
              cy="52"
              rx="30"
              ry="12"
              fill="#06b6d4"
              opacity={isOpen ? "0.22" : "0.1"}
            />
          </g>
        )}

        {(isOpen || isOpening) && (
          <g id="iron-cavity">
            <rect x="26" y="46" width="68" height="14" fill="#0f172a" />
            <rect x="28" y="48" width="64" height="10" fill="#090d16" />
            <rect x="24" y="56" width="72" height="2" fill="#1e293b" />
          </g>
        )}

        <g id="iron-base">
          <rect x="22" y="58" width="76" height="42" fill="#334155" />
          <rect x="22" y="92" width="76" height="8" fill="#0f172a" />
          <rect x="22" y="58" width="6" height="42" fill="#1e293b" />
          <rect x="92" y="58" width="6" height="42" fill="#0f172a" />

          <rect x="28" y="62" width="64" height="3" fill="#64748b" />
          <rect x="28" y="78" width="64" height="3" fill="#475569" />

          <rect x="46" y="72" width="28" height="2" fill="#0891b2" />
          <rect x="50" y="74" width="20" height="2" fill="#22d3ee" />
          <rect x="54" y="76" width="12" height="2" fill="#cffafe" />

          <rect x="34" y="58" width="8" height="42" fill="#64748b" />
          <rect x="36" y="58" width="4" height="42" fill="#94a3b8" />
          <rect x="78" y="58" width="8" height="42" fill="#64748b" />
          <rect x="80" y="58" width="4" height="42" fill="#94a3b8" />

          <rect x="36" y="64" width="4" height="4" fill="#e2e8f0" />
          <rect x="36" y="84" width="4" height="4" fill="#e2e8f0" />
          <rect x="80" y="64" width="4" height="4" fill="#e2e8f0" />
          <rect x="80" y="84" width="4" height="4" fill="#e2e8f0" />

          <rect x="52" y="60" width="16" height="18" fill="#1e293b" />
          <rect x="54" y="62" width="12" height="14" fill="#0891b2" />
          <rect x="56" y="64" width="8" height="10" fill="#06b6d4" />
          <rect x="58" y="66" width="4" height="6" fill="#cffafe" />
        </g>

        <g id="iron-lid" transform={lidTransform} className="transition-transform duration-300 ease-out">
          <rect x="18" y="44" width="84" height="16" fill="#475569" />
          <rect x="20" y="42" width="80" height="4" fill="#64748b" />
          <rect x="26" y="38" width="68" height="6" fill="#334155" />
          <rect x="30" y="36" width="60" height="3" fill="#64748b" />

          <rect x="34" y="36" width="8" height="24" fill="#64748b" />
          <rect x="36" y="36" width="4" height="24" fill="#cbd5e1" />
          <rect x="78" y="36" width="8" height="24" fill="#64748b" />
          <rect x="80" y="36" width="4" height="24" fill="#cbd5e1" />

          <rect x="36" y="46" width="4" height="4" fill="#f8fafc" />
          <rect x="80" y="46" width="4" height="4" fill="#f8fafc" />

          <rect x="54" y="50" width="12" height="14" fill="#0e7490" />
          <rect x="56" y="52" width="8" height="10" fill="#22d3ee" />
          <rect x="58" y="54" width="4" height="6" fill="#cffafe" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      className={`select-none drop-shadow-lg ${className}`}
      shapeRendering="crispEdges"
    >
      <ellipse cx="60" cy="106" rx="44" ry="8" fill="#000000" opacity="0.45" />

      {(isOpen || isOpening) && (
        <g className="transition-opacity duration-300">
          <ellipse
            cx="60"
            cy="52"
            rx="32"
            ry="14"
            fill="#eab308"
            opacity={isOpen ? "0.25" : "0.12"}
          />
        </g>
      )}

      {(isOpen || isOpening) && (
        <g id="gold-cavity">
          <rect x="26" y="46" width="68" height="14" fill="#2e1065" />
          <rect x="28" y="48" width="64" height="10" fill="#18042b" />
          <rect x="24" y="56" width="72" height="2" fill="#a16207" />
        </g>
      )}

      <g id="gold-base">
        <rect x="22" y="58" width="76" height="42" fill="#4c1d95" />
        <rect x="22" y="92" width="76" height="8" fill="#2e1065" />
        <rect x="22" y="58" width="6" height="42" fill="#3b0764" />
        <rect x="92" y="58" width="6" height="42" fill="#2e1065" />

        <rect x="26" y="60" width="68" height="4" fill="#eab308" />
        <rect x="26" y="90" width="68" height="4" fill="#ca8a04" />
        <rect x="26" y="62" width="4" height="30" fill="#eab308" />
        <rect x="90" y="62" width="4" height="30" fill="#a16207" />

        <rect x="28" y="66" width="4" height="4" fill="#a855f7" />
        <rect x="88" y="66" width="4" height="4" fill="#a855f7" />
        <rect x="28" y="82" width="4" height="4" fill="#a855f7" />
        <rect x="88" y="82" width="4" height="4" fill="#a855f7" />

        <rect x="34" y="58" width="10" height="42" fill="#ca8a04" />
        <rect x="36" y="58" width="6" height="42" fill="#fde047" />
        <rect x="76" y="58" width="10" height="42" fill="#ca8a04" />
        <rect x="78" y="58" width="6" height="42" fill="#fde047" />

        <rect x="37" y="64" width="4" height="4" fill="#ffffff" />
        <rect x="37" y="84" width="4" height="4" fill="#ffffff" />
        <rect x="79" y="64" width="4" height="4" fill="#ffffff" />
        <rect x="79" y="84" width="4" height="4" fill="#ffffff" />

        <rect x="50" y="60" width="20" height="20" fill="#ca8a04" />
        <rect x="52" y="62" width="16" height="16" fill="#fbbf24" />
        <polygon points="54,66 56,64 58,66 60,63 62,66 64,64 66,66 66,72 54,72" fill="#eab308" />
        <rect x="58" y="68" width="4" height="6" fill="#ef4444" />
        <rect x="59" y="69" width="2" height="2" fill="#ffffff" />
      </g>

      <g id="gold-lid" transform={lidTransform} className="transition-transform duration-300 ease-out">
        <rect x="16" y="44" width="88" height="16" fill="#eab308" />
        <rect x="18" y="42" width="84" height="4" fill="#fef08a" />
        <rect x="24" y="36" width="72" height="8" fill="#ca8a04" />
        <rect x="28" y="32" width="64" height="6" fill="#a16207" />
        <rect x="32" y="30" width="56" height="3" fill="#fde047" />

        <rect x="34" y="30" width="10" height="30" fill="#ca8a04" />
        <rect x="36" y="30" width="6" height="30" fill="#fde047" />
        <rect x="76" y="30" width="10" height="30" fill="#ca8a04" />
        <rect x="78" y="30" width="6" height="30" fill="#fde047" />

        <rect x="52" y="48" width="16" height="16" fill="#ca8a04" />
        <rect x="54" y="50" width="12" height="12" fill="#fde047" />
        <polygon points="56,52 58,50 60,52 62,50 64,52 64,56 56,56" fill="#ca8a04" />
        <rect x="59" y="54" width="2" height="4" fill="#ef4444" />
        <rect x="59" y="55" width="1" height="1" fill="#ffffff" />
      </g>
    </svg>
  );
};

export default ChestSvg;

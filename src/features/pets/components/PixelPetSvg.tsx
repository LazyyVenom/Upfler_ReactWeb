import React from "react";
import type { PetSpeciesId, PetStage, PetMood } from "../types/pet";
import { PET_SPECIES_CATALOG } from "../data/petSpecies";

interface PixelPetSvgProps {
  speciesId: PetSpeciesId;
  stage: PetStage;
  mood?: PetMood;
  size?: number;
  className?: string;
}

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

  const renderFox = () => {
    if (stage === "baby") {
      return (
        <g>
          <rect x="2" y="12" width="7" height="9" fill={dark} />
          <rect x="3" y="13" width="5" height="7" fill={p.primary} />
          <rect x="2" y="12" width="4" height="4" fill={p.light} />

          <rect x="13" y="3" width="4" height="6" fill={dark} />
          <rect x="14" y="4" width="2" height="4" fill={p.secondary} />
          <rect x="18" y="2" width="5" height="7" fill={dark} />
          <rect x="19" y="3" width="3" height="5" fill={p.primary} />
          <rect x="20" y="4" width="1" height="3" fill={p.light} />

          <rect x="8" y="13" width="11" height="9" fill={dark} />
          <rect x="9" y="14" width="9" height="7" fill={p.primary} />
          <rect x="11" y="16" width="5" height="5" fill={p.light} />

          <rect x="14" y="14" width="6" height="2" fill="#ef4444" />
          <rect x="19" y="15" width="2" height="2" fill="#fbbf24" />
          <rect x="15" y="16" width="2" height="3" fill="#ef4444" />

          <rect x="14" y="7" width="11" height="9" fill={dark} />
          <rect x="15" y="8" width="9" height="7" fill={p.primary} />

          <rect x="23" y="11" width="5" height="4" fill={dark} />
          <rect x="23" y="12" width="4" height="2" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {renderSideEye(19, 9, "#38bdf8")}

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
          <rect x="1" y="4" width="2" height="2" fill={p.aura} />
          <rect x="6" y="1" width="2" height="2" fill={p.aura} />

          <rect x="0" y="6" width="7" height="13" fill={dark} />
          <rect x="1" y="7" width="5" height="11" fill={p.primary} />
          <rect x="0" y="6" width="4" height="4" fill={p.light} />
          <rect x="1" y="4" width="2" height="2" fill={p.aura} />

          <rect x="4" y="4" width="6" height="11" fill={dark} />
          <rect x="5" y="5" width="4" height="9" fill={p.secondary} />
          <rect x="4" y="4" width="3" height="3" fill={p.light} />

          <rect x="15" y="2" width="4" height="7" fill={dark} />
          <rect x="16" y="3" width="2" height="5" fill={p.secondary} />
          <rect x="19" y="1" width="5" height="8" fill={dark} />
          <rect x="20" y="2" width="3" height="6" fill={p.primary} />
          <rect x="21" y="3" width="1" height="4" fill={p.light} />

          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          <rect x="16" y="12" width="6" height="7" fill={p.light} />
          <rect x="15" y="13" width="6" height="2" fill="#ef4444" />
          <rect x="18" y="15" width="3" height="3" fill="#ffffff" />
          <rect x="19" y="15" width="1" height="3" fill="#fbbf24" />

          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />
          <rect x="19" y="6" width="3" height="2" fill="#ef4444" />
          <rect x="23" y="8" width="1" height="2" fill="#ef4444" />

          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {renderSideEye(20, 8, "#38bdf8")}

          <rect x="8" y="19" width="3" height="7" fill={dark} />
          <rect x="9" y="20" width="2" height="5" fill={p.primary} />
          <rect x="9" y="24" width="2" height="2" fill={p.light} />
          <rect x="18" y="19" width="3" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="5" fill={p.primary} />
          <rect x="19" y="24" width="2" height="2" fill={p.light} />
        </g>
      );
    }

    return (
      <g>
        <rect x="0" y="1" width="3" height="3" fill={p.aura} />
        <rect x="1" y="2" width="1" height="1" fill="#ffffff" />
        <rect x="12" y="0" width="2" height="2" fill={p.aura} />
        <rect x="30" y="3" width="3" height="3" fill={p.aura} />
        <rect x="31" y="4" width="1" height="1" fill="#ffffff" />

        <rect x="0" y="3" width="9" height="17" fill={dark} />
        <rect x="1" y="4" width="7" height="15" fill={p.secondary} />
        <rect x="0" y="3" width="5" height="5" fill={p.aura} />
        <rect x="1" y="4" width="2" height="2" fill="#ffffff" />

        <rect x="4" y="1" width="8" height="15" fill={dark} />
        <rect x="5" y="2" width="6" height="13" fill={p.primary} />
        <rect x="4" y="1" width="4" height="4" fill={p.aura} />

        <rect x="16" y="0" width="4" height="7" fill={dark} />
        <rect x="17" y="1" width="2" height="5" fill={p.aura} />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />
        <rect x="22" y="0" width="2" height="2" fill="#fbbf24" />

        <rect x="8" y="11" width="14" height="10" fill={dark} />
        <rect x="9" y="12" width="12" height="8" fill={p.primary} />

        <rect x="16" y="10" width="7" height="9" fill={p.light} />
        <rect x="17" y="12" width="2" height="3" fill="#38bdf8" />
        <rect x="19" y="14" width="2" height="3" fill="#38bdf8" />
        <rect x="16" y="14" width="1" height="1" fill="#fbbf24" />

        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="22" y="4" width="3" height="3" fill="#ef4444" />
        <rect x="23" y="5" width="1" height="1" fill="#fbbf24" />

        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {renderSideEye(21, 7, "#38bdf8")}

        <rect x="8" y="18" width="4" height="8" fill={dark} />
        <rect x="9" y="19" width="2" height="5" fill={p.primary} />
        <rect x="9" y="24" width="2" height="2" fill={p.aura} />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="5" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill={p.aura} />
      </g>
    );
  };

  const renderKitty = () => {
    if (stage === "baby") {
      return (
        <g>
          <rect x="2" y="9" width="5" height="11" fill={dark} />
          <rect x="3" y="10" width="3" height="9" fill={p.secondary} />
          <rect x="2" y="8" width="3" height="3" fill="#22c55e" />
          <rect x="3" y="9" width="1" height="1" fill="#86efac" />

          <rect x="15" y="3" width="4" height="6" fill={dark} />
          <rect x="16" y="4" width="2" height="4" fill="#22c55e" />
          <rect x="19" y="2" width="4" height="6" fill={dark} />
          <rect x="20" y="3" width="2" height="4" fill={p.primary} />

          <rect x="7" y="13" width="12" height="9" fill={dark} />
          <rect x="8" y="14" width="10" height="7" fill={p.primary} />

          <rect x="11" y="16" width="4" height="3" fill="#09090b" />
          <rect x="12" y="17" width="2" height="1" fill="#22c55e" />

          <rect x="14" y="7" width="11" height="9" fill={dark} />
          <rect x="15" y="8" width="9" height="7" fill={p.secondary} />
          <rect x="17" y="9" width="7" height="5" fill="#09090b" />

          <rect x="19" y="10" width="3" height="3" fill="#22c55e" />
          <rect x="20" y="11" width="1" height="1" fill="#86efac" />

          <rect x="24" y="12" width="3" height="2" fill={p.light} />
          <rect x="26" y="12" width="1" height="1" fill="#f43f5e" />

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
          <rect x="1" y="6" width="6" height="14" fill={dark} />
          <rect x="2" y="7" width="4" height="12" fill={p.secondary} />
          <rect x="1" y="5" width="3" height="3" fill="#22c55e" />
          <rect x="3" y="4" width="4" height="10" fill={dark} />
          <rect x="4" y="5" width="2" height="8" fill="#22c55e" />

          <rect x="15" y="2" width="4" height="7" fill={dark} />
          <rect x="16" y="3" width="2" height="5" fill="#22c55e" />
          <rect x="19" y="1" width="5" height="8" fill={dark} />
          <rect x="20" y="2" width="3" height="6" fill={p.primary} />
          <rect x="21" y="1" width="1" height="2" fill="#86efac" />

          <rect x="6" y="13" width="15" height="8" fill={dark} />
          <rect x="7" y="14" width="13" height="6" fill={p.primary} />
          <rect x="8" y="14" width="10" height="1" fill="#22c55e" />
          <rect x="10" y="16" width="4" height="2" fill="#86efac" />

          <rect x="16" y="6" width="11" height="9" fill={dark} />
          <rect x="17" y="7" width="9" height="7" fill={p.primary} />

          <rect x="18" y="8" width="9" height="4" fill="#09090b" />
          <rect x="19" y="9" width="7" height="2" fill="#22c55e" />
          <rect x="20" y="9" width="4" height="1" fill="#86efac" />

          <rect x="25" y="11" width="4" height="3" fill={dark} />
          <rect x="25" y="12" width="3" height="1" fill="#c4b5fd" />

          <rect x="7" y="19" width="4" height="7" fill={dark} />
          <rect x="8" y="20" width="2" height="5" fill={p.secondary} />
          <rect x="8" y="24" width="2" height="2" fill="#22c55e" />
          <rect x="18" y="19" width="4" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="5" fill={p.secondary} />
          <rect x="19" y="24" width="2" height="2" fill="#22c55e" />
        </g>
      );
    }

    return (
      <g>
        <rect x="10" y="2" width="6" height="3" fill={dark} />
        <rect x="11" y="3" width="4" height="1" fill="#22c55e" />
        <rect x="14" y="0" width="2" height="2" fill="#a855f7" />
        <rect x="28" y="2" width="3" height="2" fill="#22c55e" />

        <rect x="0" y="4" width="7" height="15" fill={dark} />
        <rect x="1" y="5" width="5" height="13" fill={p.secondary} />
        <rect x="0" y="3" width="4" height="3" fill="#22c55e" />
        <rect x="1" y="4" width="2" height="1" fill="#ffffff" />

        <rect x="3" y="2" width="5" height="10" fill={dark} />
        <rect x="4" y="3" width="3" height="8" fill="#a855f7" />

        <rect x="15" y="0" width="5" height="8" fill={dark} />
        <rect x="16" y="1" width="3" height="6" fill="#22c55e" />
        <rect x="20" y="0" width="5" height="8" fill={dark} />
        <rect x="21" y="1" width="3" height="6" fill={p.primary} />
        <rect x="22" y="0" width="1" height="2" fill="#86efac" />

        <rect x="6" y="11" width="17" height="9" fill={dark} />
        <rect x="7" y="12" width="15" height="7" fill={p.primary} />

        <rect x="8" y="12" width="12" height="2" fill="#22c55e" />
        <rect x="11" y="14" width="6" height="2" fill="#a855f7" />
        <rect x="14" y="16" width="3" height="2" fill="#86efac" />

        <rect x="17" y="5" width="11" height="9" fill={dark} />
        <rect x="18" y="6" width="9" height="7" fill={p.primary} />

        <rect x="19" y="7" width="8" height="4" fill="#09090b" />
        <rect x="20" y="8" width="6" height="2" fill="#22c55e" />
        <rect x="22" y="8" width="2" height="1" fill="#ffffff" />

        <rect x="26" y="10" width="5" height="4" fill={dark} />
        <rect x="26" y="11" width="4" height="2" fill="#22c55e" />

        <rect x="6" y="18" width="5" height="8" fill={dark} />
        <rect x="7" y="19" width="3" height="6" fill={p.primary} />
        <rect x="7" y="24" width="3" height="2" fill="#22c55e" />
        <rect x="19" y="18" width="5" height="8" fill={dark} />
        <rect x="20" y="19" width="3" height="6" fill={p.primary} />
        <rect x="20" y="24" width="3" height="2" fill="#22c55e" />
      </g>
    );
  };

  const renderShiba = () => {
    if (stage === "baby") {
      return (
        <g>
          <rect x="2" y="10" width="6" height="6" fill={dark} />
          <rect x="3" y="11" width="4" height="4" fill={p.primary} />
          <rect x="4" y="12" width="2" height="2" fill={p.light} />

          <rect x="16" y="4" width="5" height="5" fill={dark} />
          <rect x="17" y="5" width="3" height="3" fill={p.secondary} />
          <rect x="20" y="3" width="5" height="6" fill={dark} />
          <rect x="21" y="4" width="3" height="4" fill={p.primary} />

          <rect x="7" y="12" width="13" height="10" fill={dark} />
          <rect x="8" y="13" width="11" height="8" fill={p.primary} />
          <rect x="10" y="16" width="7" height="5" fill={p.light} />

          <rect x="14" y="13" width="6" height="3" fill="#ef4444" />
          <rect x="17" y="14" width="2" height="1" fill="#ffffff" />
          <rect x="13" y="15" width="2" height="3" fill="#dc2626" />

          <rect x="14" y="7" width="11" height="10" fill={dark} />
          <rect x="15" y="8" width="9" height="8" fill={p.primary} />

          <rect x="19" y="8" width="2" height="1" fill={p.light} />

          <rect x="23" y="11" width="5" height="5" fill={dark} />
          <rect x="23" y="12" width="4" height="3" fill={p.light} />
          <rect x="27" y="11" width="1" height="2" fill={dark} />

          {renderSideEye(19, 10, "#451a03")}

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
          <rect x="1" y="7" width="7" height="8" fill={dark} />
          <rect x="2" y="8" width="5" height="6" fill={p.primary} />
          <rect x="3" y="9" width="3" height="3" fill={p.light} />

          <rect x="4" y="9" width="7" height="2" fill="#78350f" transform="rotate(-30 7 10)" />
          <rect x="3" y="8" width="2" height="2" fill="#fbbf24" transform="rotate(-30 7 10)" />

          <rect x="13" y="1" width="14" height="4" fill={dark} />
          <rect x="14" y="2" width="12" height="2" fill="#d97706" />
          <rect x="17" y="0" width="6" height="2" fill="#b45309" />

          <rect x="15" y="4" width="3" height="4" fill={dark} />
          <rect x="16" y="5" width="1" height="2" fill={p.secondary} />
          <rect x="22" y="3" width="3" height="4" fill={dark} />
          <rect x="23" y="4" width="1" height="2" fill={p.primary} />

          <rect x="7" y="12" width="14" height="9" fill={dark} />
          <rect x="8" y="13" width="12" height="7" fill={p.primary} />

          <rect x="15" y="12" width="7" height="4" fill="#ef4444" />
          <rect x="11" y="14" width="5" height="3" fill="#dc2626" />
          <rect x="8" y="16" width="3" height="3" fill="#ef4444" />

          <rect x="16" y="6" width="10" height="9" fill={dark} />
          <rect x="17" y="7" width="8" height="7" fill={p.primary} />
          <rect x="20" y="7" width="2" height="1" fill={p.light} />

          <rect x="24" y="9" width="6" height="5" fill={dark} />
          <rect x="24" y="10" width="5" height="3" fill={p.light} />
          <rect x="29" y="9" width="1" height="2" fill={dark} />

          {renderSideEye(20, 8, "#451a03")}

          <rect x="8" y="19" width="3" height="7" fill={dark} />
          <rect x="9" y="20" width="2" height="4" fill={p.primary} />
          <rect x="9" y="24" width="2" height="2" fill={p.light} />
          <rect x="18" y="19" width="3" height="7" fill={dark} />
          <rect x="19" y="20" width="2" height="4" fill={p.primary} />
          <rect x="19" y="24" width="2" height="2" fill={p.light} />
        </g>
      );
    }

    return (
      <g>
        <rect x="18" y="0" width="4" height="2" fill="#fbbf24" />
        <rect x="19" y="0" width="2" height="1" fill="#ffffff" />
        <rect x="3" y="3" width="2" height="2" fill="#fbbf24" />

        <rect x="0" y="6" width="8" height="9" fill={dark} />
        <rect x="1" y="7" width="6" height="7" fill={p.primary} />
        <rect x="2" y="8" width="4" height="4" fill="#fbbf24" />

        <rect x="14" y="0" width="14" height="6" fill={dark} />
        <rect x="15" y="1" width="12" height="4" fill="#b91c1c" />
        <rect x="19" y="0" width="4" height="2" fill="#fbbf24" />
        <rect x="17" y="1" width="2" height="2" fill="#fbbf24" />
        <rect x="23" y="1" width="2" height="2" fill="#fbbf24" />

        <rect x="13" y="10" width="6" height="7" fill="#fbbf24" />
        <rect x="14" y="12" width="4" height="4" fill="#fef08a" />
        <rect x="6" y="13" width="6" height="8" fill="#b91c1c" />
        <rect x="4" y="16" width="4" height="6" fill="#ef4444" />

        <rect x="8" y="11" width="14" height="9" fill={dark} />
        <rect x="9" y="12" width="12" height="7" fill={p.primary} />

        <rect x="17" y="5" width="10" height="9" fill={dark} />
        <rect x="18" y="6" width="8" height="7" fill={p.primary} />
        <rect x="20" y="6" width="2" height="1" fill="#ffffff" />

        <rect x="25" y="8" width="6" height="5" fill={dark} />
        <rect x="25" y="9" width="5" height="3" fill={p.light} />
        <rect x="30" y="8" width="1" height="2" fill={dark} />

        {renderSideEye(21, 7, "#451a03")}

        <rect x="8" y="18" width="4" height="8" fill={dark} />
        <rect x="9" y="19" width="2" height="5" fill={p.primary} />
        <rect x="9" y="24" width="2" height="2" fill="#fbbf24" />
        <rect x="19" y="18" width="4" height="8" fill={dark} />
        <rect x="20" y="19" width="2" height="5" fill={p.primary} />
        <rect x="20" y="24" width="2" height="2" fill="#fbbf24" />
      </g>
    );
  };

  const renderOwl = () => {
    if (stage === "baby") {
      return (
        <g>
          <rect x="4" y="24" width="24" height="3" fill={dark} />
          <rect x="5" y="25" width="22" height="1" fill="#38bdf8" />
          <rect x="8" y="25" width="3" height="2" fill="#0284c7" />

          <rect x="8" y="8" width="14" height="15" fill={dark} />
          <rect x="9" y="9" width="12" height="13" fill={p.primary} />

          <rect x="15" y="5" width="4" height="4" fill={dark} />
          <rect x="16" y="6" width="2" height="2" fill={p.accent} />

          <rect x="7" y="12" width="6" height="9" fill={dark} />
          <rect x="8" y="13" width="4" height="7" fill={p.secondary} />

          <rect x="14" y="12" width="7" height="9" fill={p.light} />
          <rect x="16" y="14" width="1" height="1" fill="#38bdf8" />
          <rect x="18" y="16" width="1" height="1" fill="#38bdf8" />

          <rect x="22" y="11" width="4" height="3" fill="#f59e0b" />

          <rect x="16" y="9" width="5" height="5" fill={dark} />
          <rect x="17" y="10" width="3" height="3" fill="#fbbf24" />
          <rect x="18" y="10" width="1" height="1" fill="#ffffff" />

          <rect x="11" y="23" width="4" height="3" fill="#f59e0b" />
          <rect x="17" y="23" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          <rect x="4" y="23" width="24" height="5" fill={dark} />
          <rect x="5" y="24" width="22" height="3" fill="#1e1b4b" />
          <rect x="6" y="24" width="20" height="1" fill="#f8fafc" />
          <rect x="15" y="25" width="2" height="2" fill="#fbbf24" />

          <rect x="8" y="6" width="14" height="17" fill={dark} />
          <rect x="9" y="7" width="12" height="15" fill={p.primary} />

          <rect x="14" y="2" width="5" height="6" fill={dark} />
          <rect x="15" y="3" width="3" height="4" fill={p.accent} />

          <rect x="5" y="9" width="8" height="13" fill={dark} />
          <rect x="6" y="10" width="6" height="11" fill={p.secondary} />
          <rect x="7" y="12" width="4" height="7" fill={p.accent} />
          <rect x="8" y="14" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="16" width="1" height="1" fill="#ffffff" />

          <rect x="14" y="11" width="7" height="10" fill={p.light} />

          <rect x="15" y="7" width="7" height="7" fill="#fbbf24" opacity="0.3" />
          <rect x="15" y="7" width="7" height="1" fill="#fbbf24" />
          <rect x="15" y="13" width="7" height="1" fill="#fbbf24" />
          <rect x="14" y="12" width="1" height="6" fill="#fbbf24" />

          <rect x="22" y="10" width="5" height="4" fill="#f59e0b" />

          {renderSideEye(17, 8, "#fbbf24")}

          <rect x="10" y="22" width="4" height="3" fill="#f59e0b" />
          <rect x="17" y="22" width="4" height="3" fill="#f59e0b" />
        </g>
      );
    }

    return (
      <g>
        <rect x="18" y="0" width="4" height="4" fill="#fbbf24" />
        <rect x="19" y="0" width="3" height="3" fill="#0f172a" />
        <rect x="1" y="2" width="2" height="2" fill="#38bdf8" />
        <rect x="30" y="1" width="2" height="2" fill="#ffffff" />

        <rect x="0" y="5" width="11" height="17" fill={dark} />
        <rect x="1" y="6" width="9" height="15" fill={p.secondary} />
        <rect x="2" y="8" width="6" height="9" fill={p.accent} />
        <rect x="3" y="10" width="2" height="2" fill="#ffffff" />
        <rect x="5" y="13" width="2" height="2" fill="#38bdf8" />

        <rect x="9" y="5" width="14" height="18" fill={dark} />
        <rect x="10" y="6" width="12" height="16" fill={p.primary} />

        <rect x="15" y="1" width="5" height="6" fill={dark} />
        <rect x="16" y="2" width="3" height="4" fill={p.accent} />

        <rect x="20" y="5" width="2" height="2" fill="#fbbf24" />
        <rect x="20" y="5" width="1" height="1" fill="#ffffff" />

        <rect x="15" y="11" width="8" height="10" fill={p.light} />
        <rect x="17" y="13" width="4" height="6" fill={p.accent} />

        <rect x="23" y="9" width="5" height="4" fill="#f59e0b" />

        {renderSideEye(19, 7, "#fbbf24")}

        <rect x="5" y="24" width="22" height="3" fill="#38bdf8" />
        <rect x="11" y="22" width="4" height="3" fill="#f59e0b" />
        <rect x="19" y="22" width="4" height="3" fill="#f59e0b" />
      </g>
    );
  };

  const renderDragon = () => {
    if (stage === "baby") {
      return (
        <g>
          <rect x="4" y="12" width="12" height="12" fill={dark} />
          <rect x="5" y="13" width="10" height="10" fill="#f59e0b" />
          <rect x="6" y="14" width="8" height="8" fill="#fbbf24" />
          <rect x="8" y="16" width="2" height="2" fill="#ef4444" />
          <rect x="11" y="16" width="2" height="2" fill="#ef4444" />
          <rect x="9" y="18" width="2" height="2" fill="#ef4444" />
          <rect x="10" y="19" width="1" height="1" fill="#ef4444" />

          <rect x="1" y="8" width="7" height="14" fill={dark} />
          <rect x="2" y="9" width="5" height="12" fill={p.primary} />
          <rect x="3" y="11" width="3" height="9" fill={p.light} />

          <rect x="14" y="2" width="4" height="6" fill={dark} />
          <rect x="15" y="3" width="2" height="4" fill="#b45309" />
          <rect x="17" y="1" width="4" height="6" fill={dark} />
          <rect x="18" y="2" width="2" height="4" fill="#b45309" />
          <rect x="19" y="1" width="2" height="2" fill="#fbbf24" />

          <rect x="12" y="6" width="11" height="9" fill={dark} />
          <rect x="13" y="7" width="9" height="7" fill={p.primary} />

          <rect x="1" y="8" width="2" height="3" fill="#047857" />
          <rect x="3" y="6" width="2" height="3" fill="#047857" />

          <rect x="22" y="11" width="6" height="4" fill={dark} />
          <rect x="22" y="12" width="5" height="2" fill={p.accent} />
          <rect x="26" y="13" width="4" height="1" fill="#4ade80" />
          <rect x="28" y="14" width="3" height="1" fill="#4ade80" />

          {renderSideEye(17, 8, "#ef4444")}

          <rect x="15" y="16" width="3" height="4" fill={dark} />
          <rect x="16" y="17" width="2" height="3" fill="#fbbf24" />
        </g>
      );
    }

    if (stage === "companion") {
      return (
        <g>
          <rect x="1" y="2" width="6" height="6" fill={dark} />
          <rect x="2" y="3" width="4" height="4" fill="#f59e0b" />
          <rect x="3" y="4" width="2" height="2" fill="#ef4444" />
          <rect x="2" y="3" width="1" height="1" fill="#ffffff" />

          <rect x="0" y="14" width="10" height="10" fill={dark} />
          <rect x="1" y="15" width="8" height="8" fill={p.primary} />
          <rect x="2" y="16" width="6" height="4" fill={p.light} />
          <rect x="4" y="17" width="1" height="3" fill="#ca8a04" />
          <rect x="6" y="17" width="1" height="3" fill="#ca8a04" />

          <rect x="6" y="8" width="9" height="10" fill={dark} />
          <rect x="7" y="9" width="7" height="8" fill={p.primary} />
          <rect x="8" y="10" width="5" height="5" fill={p.light} />

          <rect x="0" y="13" width="3" height="3" fill="#052e16" />
          <rect x="4" y="7" width="3" height="3" fill="#052e16" />
          <rect x="8" y="6" width="3" height="3" fill="#052e16" />
          <rect x="12" y="5" width="3" height="3" fill="#052e16" />

          <rect x="14" y="0" width="4" height="7" fill={dark} />
          <rect x="15" y="1" width="2" height="5" fill="#b45309" />
          <rect x="17" y="0" width="5" height="8" fill={dark} />
          <rect x="18" y="1" width="3" height="6" fill="#d97706" />
          <rect x="19" y="0" width="2" height="2" fill="#fbbf24" />
          <rect x="21" y="2" width="2" height="2" fill="#fbbf24" />

          <rect x="14" y="6" width="12" height="9" fill={dark} />
          <rect x="15" y="7" width="10" height="7" fill={p.primary} />

          <rect x="23" y="9" width="7" height="6" fill={dark} />
          <rect x="23" y="10" width="6" height="4" fill={p.accent} />
          <rect x="28" y="11" width="1" height="1" fill={dark} />
          <rect x="25" y="13" width="2" height="2" fill="#ffffff" />

          <rect x="24" y="13" width="8" height="2" fill="#4ade80" />
          <rect x="29" y="14" width="3" height="5" fill="#4ade80" />
          <rect x="22" y="14" width="4" height="2" fill="#4ade80" />
          <rect x="20" y="15" width="3" height="4" fill="#4ade80" />

          {renderSideEye(19, 8, "#ef4444")}

          <rect x="14" y="18" width="5" height="7" fill={dark} />
          <rect x="15" y="19" width="3" height="5" fill={p.secondary} />
          <rect x="15" y="24" width="4" height="2" fill="#fbbf24" />
          <rect x="9" y="20" width="4" height="6" fill={dark} />
          <rect x="10" y="21" width="2" height="4" fill="#fbbf24" />
        </g>
      );
    }

    return (
      <g>
        <rect x="1" y="2" width="4" height="4" fill="#f59e0b" />
        <rect x="2" y="3" width="2" height="2" fill="#ef4444" />
        <rect x="8" y="0" width="4" height="4" fill="#f59e0b" />
        <rect x="9" y="1" width="2" height="2" fill="#ef4444" />
        <rect x="15" y="0" width="4" height="4" fill="#f59e0b" />
        <rect x="16" y="1" width="2" height="2" fill="#ef4444" />
        <rect x="27" y="1" width="5" height="5" fill="#f59e0b" />
        <rect x="28" y="2" width="3" height="3" fill="#ef4444" />
        <rect x="29" y="3" width="1" height="1" fill="#ffffff" />
        <rect x="29" y="9" width="3" height="3" fill="#f59e0b" />
        <rect x="30" y="10" width="1" height="1" fill="#ef4444" />
        <rect x="0" y="10" width="3" height="3" fill="#f59e0b" />
        <rect x="1" y="11" width="1" height="1" fill="#ef4444" />
        <rect x="0" y="22" width="4" height="4" fill="#f59e0b" />
        <rect x="1" y="23" width="2" height="2" fill="#ef4444" />

        <rect x="1" y="14" width="11" height="11" fill={dark} />
        <rect x="2" y="15" width="9" height="9" fill={p.primary} />
        <rect x="4" y="17" width="6" height="5" fill="#fef08a" />
        <rect x="6" y="18" width="1" height="4" fill="#eab308" />
        <rect x="8" y="18" width="1" height="4" fill="#eab308" />

        <rect x="6" y="8" width="10" height="10" fill={dark} />
        <rect x="7" y="9" width="8" height="8" fill={p.primary} />
        <rect x="9" y="10" width="5" height="6" fill="#fef08a" />

        <rect x="1" y="13" width="3" height="3" fill="#052e16" />
        <rect x="4" y="6" width="3" height="3" fill="#052e16" />
        <rect x="9" y="5" width="3" height="3" fill="#052e16" />
        <rect x="13" y="4" width="3" height="3" fill="#052e16" />

        <rect x="14" y="0" width="4" height="7" fill={dark} />
        <rect x="15" y="1" width="2" height="5" fill="#fbbf24" />
        <rect x="17" y="0" width="5" height="8" fill={dark} />
        <rect x="18" y="1" width="3" height="6" fill="#fbbf24" />
        <rect x="19" y="0" width="2" height="2" fill="#ffffff" />
        <rect x="21" y="1" width="3" height="3" fill="#fbbf24" />

        <rect x="15" y="5" width="12" height="10" fill={dark} />
        <rect x="16" y="6" width="10" height="8" fill={p.primary} />

        <rect x="24" y="8" width="7" height="6" fill={dark} />
        <rect x="24" y="9" width="6" height="4" fill={p.accent} />
        <rect x="29" y="10" width="1" height="1" fill={dark} />
        <rect x="26" y="12" width="2" height="2" fill="#ffffff" />

        <rect x="25" y="12" width="7" height="2" fill="#4ade80" />
        <rect x="29" y="14" width="3" height="6" fill="#4ade80" />
        <rect x="23" y="13" width="4" height="2" fill="#4ade80" />
        <rect x="21" y="14" width="3" height="6" fill="#4ade80" />
        <rect x="19" y="18" width="3" height="2" fill="#86efac" />

        {renderSideEye(20, 7, "#ef4444")}

        <rect x="15" y="17" width="5" height="8" fill={dark} />
        <rect x="16" y="18" width="3" height="6" fill={p.secondary} />
        <rect x="16" y="23" width="4" height="3" fill="#fbbf24" />
        <rect x="9" y="19" width="5" height="7" fill={dark} />
        <rect x="10" y="20" width="3" height="5" fill="#fbbf24" />
      </g>
    );
  };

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

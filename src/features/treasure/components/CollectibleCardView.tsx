import React from "react";
import type { CollectibleCard } from "../types/treasure";
import { DEFAULT_AVATAR_CONFIG } from "@/features/avatar/data/avatarPresets";
import { PixelAvatarSvg } from "@/features/avatar/components/PixelAvatarSvg";
import PixelPetSvg from "@/features/pets/components/PixelPetSvg";
import type { PetSpeciesId } from "@/features/pets/types/pet";
import { FaPaw, FaUserTie, FaCheck, FaLock } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

interface CollectibleCardViewProps {
  card: CollectibleCard;
  currentCount?: number;
  isFlipped?: boolean;
  isInteractive?: boolean;
  isNewUnlock?: boolean;
  onFlip?: () => void;
  onClick?: () => void;
  size?: "sm" | "md" | "lg" | "fluid";
  className?: string;
  showProgress?: boolean;
}

export const CollectibleCardView: React.FC<CollectibleCardViewProps> = ({
  card,
  currentCount = 0,
  isFlipped = true,
  isInteractive = false,
  isNewUnlock = false,
  onFlip,
  onClick,
  size = "md",
  className = "",
  showProgress = true,
}) => {
  const isUnlocked = currentCount >= card.requiredCount;
  const isPet = card.category === "pet";

  // Card dimensions based on size
  const sizeClasses = {
    sm: "w-[185px] h-[265px] text-xs",
    md: "w-[220px] h-[310px] text-sm",
    lg: "w-[260px] h-[360px] text-base",
    fluid: "w-full max-w-[240px] h-[280px] text-xs",
  }[size];

  const avatarSize = {
    sm: 64,
    md: 80,
    lg: 96,
    fluid: 70,
  }[size];

  const petSize = {
    sm: 56,
    md: 72,
    lg: 88,
    fluid: 64,
  }[size];

  // Helper to compose avatar preview config
  const composedAvatarConfig = {
    ...DEFAULT_AVATAR_CONFIG,
    ...(card.avatarPreviewConfig || {}),
    displayMode: "standalone" as const,
  };

  const handleCardClick = () => {
    if (onFlip) {
      onFlip();
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`relative select-none perspective-1000 ${sizeClasses} min-w-0 ${
        isInteractive ? "cursor-pointer group hover:scale-[1.02] active:scale-[0.99]" : ""
      } transition-transform duration-300 ${className}`}
      style={{ perspective: "1000px" }}
    >
      <div
        className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
          isFlipped ? "rotate-y-0" : "rotate-y-180"
        }`}
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(0deg)" : "rotateY(180deg)",
        }}
      >
        {/* ================= BACK OF CARD (Face Down) ================= */}
        <div
          className={`absolute inset-0 backface-hidden rounded-2xl border-2 border-ui-border bg-ui-surface-raised p-3 flex flex-col items-center justify-between shadow-xl overflow-hidden ${
            !isFlipped ? "" : "pointer-events-none"
          }`}
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="absolute inset-2 rounded-xl border border-dashed border-ui-border opacity-50" />

          {/* Top Label */}
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-ui-text-muted z-10 pt-1">
            <IoSparkles className="text-ui-accent animate-pulse" />
            <span>UpFler Secret Card</span>
          </div>

          {/* Center Seal */}
          <div className="relative z-10 flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-ui-surface-inset border border-ui-border shadow-inner w-full max-w-[140px]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-ui-accent/15 border border-ui-accent/30 flex items-center justify-center text-ui-accent shadow-md mb-2">
              <IoSparkles size={22} className="animate-spin-slow" />
            </div>
            <span className="text-xs font-black tracking-wider text-ui-text-heading">
              TAP TO FLIP
            </span>
            <span className="text-[10px] text-ui-text-muted font-medium mt-0.5">
              Hidden Loot
            </span>
          </div>

          {/* Bottom Label */}
          <div className="w-full flex items-center justify-center gap-1 text-[9px] text-ui-text-faded z-10 pb-1 font-semibold uppercase tracking-wider">
            <span>Collectible Card</span>
          </div>
        </div>

        {/* ================= FRONT OF CARD (Face Up / Revealed) ================= */}
        <div
          className={`absolute inset-0 backface-hidden rounded-2xl border-2 ${
            isUnlocked
              ? "border-emerald-500/80 shadow-emerald-500/10"
              : isPet
              ? "border-amber-500/40"
              : "border-cyan-500/40"
          } bg-zinc-900 p-2.5 sm:p-3 flex flex-col justify-between shadow-xl overflow-hidden text-white min-w-0`}
          style={{ backfaceVisibility: "hidden" }}
        >
          {/* Newly Unlocked Celebration Ribbon */}
          {isNewUnlock && (
            <div className="absolute -top-1 -right-8 rotate-45 bg-amber-400 text-amber-950 text-[8.5px] font-black tracking-wider px-8 py-1 shadow-lg z-30 uppercase">
              ✨ UNLOCKED!
            </div>
          )}

          {/* Card Header: Category & Counter */}
          <div className="flex items-center justify-between gap-1 z-10 w-full min-w-0">
            <div
              className={`flex items-center gap-1 text-[9.5px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-md min-w-0 truncate max-w-[70%] border ${
                isPet
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                  : "bg-cyan-500/15 border-cyan-500/30 text-cyan-400"
              }`}
            >
              {isPet ? (
                <>
                  <FaPaw size={9} className="shrink-0" />
                  <span className="truncate">Pet Companion</span>
                </>
              ) : (
                <>
                  <FaUserTie size={9} className="shrink-0" />
                  <span className="capitalize truncate">{card.slot || "Cosmetic"}</span>
                </>
              )}
            </div>

            <span
              className={`text-[9.5px] sm:text-[10px] font-black px-1.5 py-0.5 rounded shrink-0 border ${
                isUnlocked
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  : isPet
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                  : "bg-cyan-500/20 text-cyan-300 border-cyan-500/30"
              }`}
            >
              {currentCount} / {card.requiredCount}
            </span>
          </div>

          {/* Card Visual Artwork Window */}
          <div className="relative my-1 flex-1 min-h-[85px] rounded-xl bg-black/60 border border-white/10 flex items-center justify-center overflow-hidden p-1 shadow-inner group-hover:bg-black/50 transition-colors w-full">
            {/* Live SVG Render: Pet or Avatar Item */}
            <div className="relative z-10 transform transition-transform duration-300 group-hover:scale-105">
              {isPet ? (
                <PixelPetSvg
                  speciesId={(card.petSpeciesPreview || card.targetValue) as PetSpeciesId}
                  stage="baby"
                  mood="content"
                  size={petSize}
                />
              ) : (
                <PixelAvatarSvg
                  config={composedAvatarConfig}
                  size={avatarSize}
                />
              )}
            </div>

            {/* Card Status Watermark */}
            {isUnlocked && (
              <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-[8px] font-extrabold flex items-center gap-0.5">
                <FaCheck size={7} />
                <span>UNLOCKED</span>
              </div>
            )}
          </div>

          {/* Card Info: Name & Flavor Lore */}
          <div className="flex flex-col gap-0.5 z-10 px-0.5 text-center w-full min-w-0">
            <h4 className="text-xs font-bold leading-snug text-white truncate drop-shadow-sm w-full">
              {card.name}
            </h4>
            <p className="text-[9.5px] sm:text-[10px] text-slate-300 leading-tight line-clamp-2 font-normal w-full">
              {card.perkSummary || card.description}
            </p>
          </div>

          {/* Card Footer: 4-Card Progress Segmented Gauge */}
          {showProgress && (
            <div className="mt-1 pt-1.5 border-t border-white/10 flex flex-col gap-1 z-10 w-full min-w-0">
              <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] w-full min-w-0">
                <span className="text-slate-300 flex items-center gap-1 font-medium truncate">
                  {isUnlocked ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1 truncate">
                      <FaCheck size={8} className="shrink-0" /> Ready to Equip
                    </span>
                  ) : (
                    <span className="text-slate-400 flex items-center gap-1 truncate">
                      <FaLock size={8} className="shrink-0" /> Unlock Progress
                    </span>
                  )}
                </span>
                <span
                  className={`shrink-0 ${
                    isUnlocked
                      ? "text-emerald-300 font-black"
                      : isPet
                      ? "text-amber-300 font-bold"
                      : "text-cyan-300 font-bold"
                  }`}
                >
                  {currentCount}/4
                </span>
              </div>

              {/* 4-Step Segmented Bar */}
              <div className="grid grid-cols-4 gap-1 w-full h-1.5">
                {[0, 1, 2, 3].map((step) => {
                  const isFilled = currentCount > step;
                  return (
                    <div
                      key={step}
                      className={`rounded-full transition-all duration-300 ${
                        isFilled
                          ? isUnlocked
                            ? "bg-emerald-400 shadow-xs shadow-emerald-400/50"
                            : isPet
                            ? "bg-amber-400 shadow-xs shadow-amber-400/50"
                            : "bg-cyan-400 shadow-xs shadow-cyan-400/50"
                          : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectibleCardView;

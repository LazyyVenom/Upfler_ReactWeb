import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { usePetStore } from "../store/petStore";
import {
  getStageFromLevel,
  getRequiredXpForLevel,
  calculatePetMood,
  PET_SPECIES_CATALOG,
} from "../data/petSpecies";
import PixelPetSvg from "./PixelPetSvg";
import PetSanctuaryModal from "./PetSanctuaryModal";
import {
  FaHeart,
  FaDrumstickBite,
  FaBrain,
  FaPaw,
  FaChevronDown,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

interface FloatingHeart {
  id: number;
  x: number;
  text: string;
}

export const FloatingPetCompanion: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const interactWithPet = usePetStore((s) => s.interactWithPet);
  const feedPet = usePetStore((s) => s.feedPet);
  const recordDailyVisit = usePetStore((s) => s.recordDailyVisit);

  const [isExpanded, setIsExpanded] = useState(false);
  const [isSanctuaryOpen, setIsSanctuaryOpen] = useState(false);

  // Floating particles
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [isWiggling, setIsWiggling] = useState(false);
  const [feedNotification, setFeedNotification] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

  // Daily visit on mount
  useEffect(() => {
    recordDailyVisit();
  }, [recordDailyVisit]);

  // Click outside to collapse
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        isExpanded &&
        cardRef.current &&
        !cardRef.current.contains(e.target as Node)
      ) {
        setIsExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isExpanded]);

  if (!primaryPet) return null;

  const speciesConfig =
    PET_SPECIES_CATALOG[primaryPet.speciesId] || PET_SPECIES_CATALOG.fox;
  const stage = getStageFromLevel(primaryPet.level);
  const requiredXp = getRequiredXpForLevel(primaryPet.level);
  const moodStatus = calculatePetMood(primaryPet);
  const xpPercent = Math.min(100, Math.round((primaryPet.xp / requiredXp) * 100));

  const stageLabels = {
    baby: "Baby",
    companion: "Companion",
    awakened: "Awakened",
  };

  const handlePetInteraction = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsWiggling(true);
    setTimeout(() => setIsWiggling(false), 400);

    const result = interactWithPet(primaryPet.id);
    const newHeart: FloatingHeart = {
      id: Date.now() + Math.random(),
      x: Math.floor(Math.random() * 40) - 20,
      text: result.luckyTreatFound ? "🍖 +1 Treat!" : "+5 Bond ❤️",
    };

    setFloatingHearts((prev) => [...prev, newHeart]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1200);
  };

  const handleFeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (treatsCount <= 0 || primaryPet.vitality >= 100) return;
    const success = feedPet(primaryPet.id);
    if (success) {
      setFeedNotification("+50 Pet XP! 🍖");
      setTimeout(() => setFeedNotification(null), 2000);
      setIsWiggling(true);
      setTimeout(() => setIsWiggling(false), 400);
    }
  };

  return (
    <>
      <div ref={cardRef} className="fixed bottom-5 right-5 z-40 select-none">
        {/* COLLAPSED FLOATING ISLAND / PILL */}
        {!isExpanded && (
          <div className="relative group">
            {/* Playful Floating Hover Speech Bubble */}
            <div className="absolute -top-10 right-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0 z-50">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-ui-bold text-ui-text-inverse text-[11px] font-semibold shadow-lg whitespace-nowrap border border-ui-border-bold">
                <span>{moodStatus.mood === "sleepy" ? "😴" : moodStatus.mood === "hungry" ? "🍖" : "✨"}</span>
                <span className="truncate max-w-[180px] italic">&ldquo;{moodStatus.quote}&rdquo;</span>
                {/* Arrow down */}
                <div className="absolute -bottom-1 right-6 w-2 h-2 bg-ui-bold rotate-45 border-r border-b border-ui-border-bold" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="relative flex items-center gap-2.5 p-1.5 pr-4 rounded-full border border-ui-border bg-ui-surface-raised/95 backdrop-blur-md shadow-xl hover:border-ui-border-bold hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer select-none"
              title={`Click to interact with ${primaryPet.nickname}`}
            >
              {/* Pet Avatar Circle with Species Aura Glow */}
              <div
                className="relative w-11 h-11 rounded-full border flex items-center justify-center p-1 overflow-hidden transition-transform duration-300 group-hover:rotate-3 shadow-inner"
                style={{
                  backgroundColor: `${speciesConfig.palette.primary}15`,
                  borderColor: `${speciesConfig.palette.primary}40`,
                }}
              >
                <PixelPetSvg
                  speciesId={primaryPet.speciesId}
                  stage={stage}
                  mood={moodStatus.mood}
                  size={36}
                  animate={true}
                />

                {/* Hunger/Sleepy Badge Dot */}
                {moodStatus.mood === "hungry" && (
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-ui-surface animate-ping" />
                )}
                {moodStatus.mood === "hungry" && (
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-ui-surface" />
                )}
              </div>

              {/* Pet Info & Live Status Pill */}
              <div className="flex flex-col items-start text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-ui-text-heading tracking-tight">
                    {primaryPet.nickname}
                  </span>
                  <span className="text-[9px] font-bold text-ui-accent px-1.5 py-0.2 rounded-full bg-ui-accent/10 border border-ui-accent/20">
                    Lvl {primaryPet.level}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-ui-text-muted mt-0.5">
                  <span className="flex items-center gap-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: speciesConfig.palette.primary }}
                    />
                    {stageLabels[stage]}
                  </span>
                  <span>&bull;</span>
                  <span className="font-semibold text-ui-text flex items-center gap-0.5">
                    🍖 {treatsCount}
                  </span>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* EXPANDED POPUP COMPANION CARD */}
        {isExpanded && (
          <div className="w-80 sm:w-88 rounded-2xl border border-ui-border bg-ui-surface-raised/95 backdrop-blur-xl shadow-2xl p-4 flex flex-col gap-3 text-center transition-all animate-in fade-in zoom-in-95 duration-200">
            {/* Header: Name, Stage, Sanctuary & Collapse button */}
            <div className="flex items-center justify-between w-full pb-2 border-b border-ui-border">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-ui-text-heading">
                  {primaryPet.nickname}
                </span>
                <span className="text-[10px] font-semibold text-ui-accent px-1.5 py-0.2 rounded-md bg-ui-accent/10 border border-ui-accent/20">
                  {stageLabels[stage]}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  to="/pets"
                  onClick={() => setIsExpanded(false)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-ui-text-muted hover:text-ui-accent transition-colors cursor-pointer px-2.5 py-1 rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover shadow-2xs"
                  title="Open full /pets habitat page"
                >
                  <span>Habitat</span>
                  <FaArrowUpRightFromSquare size={9} />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="p-1 text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer rounded-lg hover:bg-ui-hover"
                  title="Minimize"
                >
                  <FaChevronDown size={12} />
                </button>
              </div>
            </div>

            {/* Mood Dialogue Speech Bubble */}
            <div className="relative w-full p-2.5 rounded-xl border border-ui-border bg-ui-surface text-left shadow-2xs">
              <div className="flex items-center justify-between gap-1 mb-1">
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md border uppercase tracking-wider ${moodStatus.badgeClass}`}
                >
                  {moodStatus.label}
                </span>
                <span className="text-[10px] text-ui-text-faded">
                  {speciesConfig.title}
                </span>
              </div>
              <p className="text-xs text-ui-text font-medium italic leading-relaxed">
                &ldquo;{moodStatus.quote}&rdquo;
              </p>
              <div className="absolute -bottom-1.5 left-8 w-3 h-3 bg-ui-surface border-b border-r border-ui-border rotate-45" />
            </div>

            {/* Clickable Pixel Pet Canvas with Floating Particles */}
            <div className="relative flex flex-col items-center justify-center my-1">
              {/* Floating Hearts Particles */}
              <div className="absolute inset-0 pointer-events-none z-30">
                {floatingHearts.map((h) => (
                  <div
                    key={h.id}
                    style={{ transform: `translateX(${h.x}px)` }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 animate-float-up text-xs font-bold text-rose-500 whitespace-nowrap drop-shadow-xs flex items-center gap-1"
                  >
                    {h.text}
                  </div>
                ))}
                {feedNotification && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold text-amber-500 whitespace-nowrap bg-ui-surface px-2 py-0.5 rounded-md border border-ui-border shadow-xs animate-pulse">
                    {feedNotification}
                  </div>
                )}
              </div>

              {/* Clickable Pet Avatar */}
              <button
                type="button"
                onClick={handlePetInteraction}
                title="Tap to pet & bond!"
                className={`p-3 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-transform cursor-pointer shadow-2xs select-none active:scale-95 ${
                  isWiggling ? "scale-105" : ""
                }`}
              >
                <PixelPetSvg
                  speciesId={primaryPet.speciesId}
                  stage={stage}
                  mood={moodStatus.mood}
                  size={88}
                  animate={true}
                />
              </button>
              <span className="text-[10px] text-ui-text-faded mt-1 flex items-center gap-1">
                <FaPaw size={9} /> Tap to pet &amp; bond
              </span>
            </div>

            {/* Level & XP Progress Bar */}
            <div className="w-full flex flex-col gap-1 p-2 rounded-xl bg-ui-surface border border-ui-border">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-ui-text">
                  Level {primaryPet.level}
                </span>
                <span className="text-ui-text-muted font-medium text-[10px]">
                  {primaryPet.xp} / {requiredXp} XP ({xpPercent}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-ui-surface-inset overflow-hidden border border-ui-border">
                <div
                  className="h-full bg-ui-accent transition-all duration-500 rounded-full"
                  style={{ width: `${Math.max(xpPercent, 4)}%` }}
                />
              </div>
            </div>

            {/* 4 Attributes Grid */}
            <div className="grid grid-cols-4 gap-1 w-full">
              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Bond: Increases with visits and petting"
              >
                <FaHeart size={11} className="text-rose-500" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.bondPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Bond</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Vitality: Kept high through daily feeding"
              >
                <FaDrumstickBite size={11} className="text-amber-500" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.vitality}%
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Vitality</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Wisdom: Increases with tasks and daily learnings"
              >
                <FaBrain size={11} className="text-sky-500" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.wisdomPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Wisdom</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Spirit: Maintained through habit streaks"
              >
                <IoSparkles size={11} className="text-purple-500" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.spiritPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Spirit</span>
              </div>
            </div>

            {/* Daily Feed Action Button */}
            <div className="w-full pt-1">
              <button
                type="button"
                onClick={handleFeed}
                disabled={treatsCount <= 0 || primaryPet.vitality >= 100}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs select-none ${
                  treatsCount > 0 && primaryPet.vitality < 100
                    ? "bg-ui-bold text-ui-text-inverse hover:opacity-90 active:scale-[0.99]"
                    : "bg-ui-surface border border-ui-border text-ui-text-muted cursor-not-allowed opacity-60"
                }`}
              >
                <FaDrumstickBite size={12} className="text-amber-400" />
                <span>
                  {primaryPet.vitality >= 100
                    ? "Fully Fed Today (100%)"
                    : `Feed Treat (🍖 ${treatsCount} left)`}
                </span>
              </button>
            </div>

            {/* View Full Habitat Page Link */}
            <div className="w-full pt-0.5">
              <Link
                to="/pets"
                onClick={() => setIsExpanded(false)}
                className="w-full py-1.5 px-3 rounded-xl text-[11px] font-medium text-ui-text-muted hover:text-ui-text bg-ui-surface border border-ui-border flex items-center justify-center gap-1.5 transition-colors cursor-pointer hover:bg-ui-hover"
              >
                <span>Open Sanctuary &amp; Evolution Page</span>
                <FaArrowUpRightFromSquare size={9} />
              </Link>
            </div>
          </div>
        )}
      </div>

      <PetSanctuaryModal
        isOpen={isSanctuaryOpen}
        onClose={() => setIsSanctuaryOpen(false)}
      />
    </>
  );
};

export default FloatingPetCompanion;

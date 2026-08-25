import React, { useState, useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { usePetStore } from "../store/petStore";
import {
  getStageFromLevel,
  getRequiredXpForLevel,
  calculatePetMood,
  PET_SPECIES_CATALOG,
} from "../data/petSpecies";
import PixelPetSvg from "./PixelPetSvg";
import PetSanctuaryModal from "./PetSanctuaryModal";
import { FaHeart, FaDrumstickBite, FaBrain, FaPaw } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";
import { FaLayerGroup } from "react-icons/fa6";

interface FloatingHeart {
  id: number;
  x: number;
  text: string;
}

interface PetCompanionWidgetProps {
  onOpenSanctuary?: () => void;
}

export const PetCompanionWidget: React.FC<PetCompanionWidgetProps> = ({
  onOpenSanctuary,
}) => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const interactWithPet = usePetStore((s) => s.interactWithPet);
  const feedPet = usePetStore((s) => s.feedPet);
  const recordDailyVisit = usePetStore((s) => s.recordDailyVisit);

  const [isSanctuaryOpen, setIsSanctuaryOpen] = useState(false);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

  // Particle feedback states
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [isWiggling, setIsWiggling] = useState(false);
  const [feedNotification, setFeedNotification] = useState<string | null>(null);

  // Trigger daily visit on mount
  useEffect(() => {
    recordDailyVisit();
  }, [recordDailyVisit]);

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

  // Tactile Petting / Interaction Action
  const handlePetInteraction = () => {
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

  // Feeding Action
  const handleFeed = () => {
    if (treatsCount <= 0) return;
    const success = feedPet(primaryPet.id);
    if (success) {
      setFeedNotification("+50 Pet XP! 🍖");
      setTimeout(() => setFeedNotification(null), 2000);
      setIsWiggling(true);
      setTimeout(() => setIsWiggling(false), 400);
    }
  };

  return (
    <RightSideWrapper heading="Companion">
      <div className="flex flex-col items-center gap-3 w-full text-center">
        {/* Top Header: Pet Name & Sanctuary link */}
        <div className="flex items-center justify-between w-full px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-ui-text-heading">
              {primaryPet.nickname}
            </span>
            <span className="text-[10px] font-semibold text-ui-accent px-1.5 py-0.2 rounded-md bg-ui-accent/10 border border-ui-accent/20">
              {stageLabels[stage]}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSanctuary || (() => setIsSanctuaryOpen(true))}
            className="flex items-center gap-1 text-[11px] font-semibold text-ui-text-muted hover:text-ui-accent transition-colors cursor-pointer"
          >
            <FaLayerGroup size={10} />
            <span>Sanctuary ({userPets.length})</span>
          </button>
        </div>

        {/* Dynamic Mood Dialogue Speech Bubble */}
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

          {/* Speech bubble pointer */}
          <div className="absolute -bottom-1.5 left-10 w-3 h-3 bg-ui-surface border-b border-r border-ui-border rotate-45" />
        </div>

        {/* Interactive Pixel Pet Canvas */}
        <div className="relative flex flex-col items-center justify-center my-1">
          {/* Floating Heart & Treat Particles */}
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
            title="Tap to pet & bond with your companion!"
            className={`p-3 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-transform cursor-pointer shadow-2xs select-none active:scale-95 ${
              isWiggling ? "scale-105" : ""
            }`}
          >
            <PixelPetSvg
              speciesId={primaryPet.speciesId}
              stage={stage}
              mood={moodStatus.mood}
              size={92}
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

        {/* 4 Multi-Dimensional Attributes Grid */}
        <div className="grid grid-cols-4 gap-1 w-full">
          {/* Bond */}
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

          {/* Vitality */}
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

          {/* Wisdom */}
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

          {/* Spirit */}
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

        {/* Daily Feed CTA Button */}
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
      </div>

      <PetSanctuaryModal
        isOpen={isSanctuaryOpen}
        onClose={() => setIsSanctuaryOpen(false)}
      />
    </RightSideWrapper>
  );
};

export default PetCompanionWidget;

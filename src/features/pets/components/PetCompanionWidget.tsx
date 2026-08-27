import React, { useState, useEffect } from "react";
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
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export const PetCompanionWidget: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const interactWithPet = usePetStore((s) => s.interactWithPet);
  const feedPet = usePetStore((s) => s.feedPet);
  const recordDailyVisit = usePetStore((s) => s.recordDailyVisit);

  const [isSanctuaryOpen, setIsSanctuaryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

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

  const handlePetInteraction = () => {
    const result = interactWithPet(primaryPet.id);
    setToastMessage(result.luckyTreatFound ? "+1 Treat Found! 🍖" : "+5 Bond ❤️");
    setTimeout(() => setToastMessage(null), 1200);
  };

  const handleFeed = () => {
    if (treatsCount <= 0 || primaryPet.vitality >= 100) return;
    const success = feedPet(primaryPet.id);
    if (success) {
      setToastMessage("+50 Pet XP! 🍖");
      setTimeout(() => setToastMessage(null), 1200);
    }
  };

  return (
    <>
      <div className="w-full flex flex-col gap-3 rounded-2xl border border-ui-border bg-ui-surface-raised p-4 shadow-2xs text-center">
        {/* Header: Name, Stage & Sanctuary button */}
        <div className="flex items-center justify-between w-full pb-2 border-b border-ui-border">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-ui-text-heading">
              {primaryPet.nickname}
            </span>
            <span className="text-[10px] font-semibold text-ui-accent px-1.5 py-0.2 rounded-md bg-ui-accent/10 border border-ui-accent/20">
              {stageLabels[stage]}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsSanctuaryOpen(true)}
            className="flex items-center gap-1 text-[11px] font-semibold text-ui-text-muted hover:text-ui-accent cursor-pointer px-2 py-0.5 rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover shadow-2xs"
            title="Manage all companions in the Sanctuary"
          >
            <span>Sanctuary</span>
            <FaArrowUpRightFromSquare size={9} />
          </button>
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
          <div className="absolute -bottom-1.5 left-10 w-3 h-3 bg-ui-surface border-b border-r border-ui-border rotate-45" />
        </div>

        {/* Pixel Pet Canvas */}
        <div className="relative flex flex-col items-center justify-center my-1">
          {toastMessage && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold text-ui-accent whitespace-nowrap bg-ui-surface px-2 py-0.5 rounded-md border border-ui-border shadow-xs">
              {toastMessage}
            </div>
          )}

          {/* Clickable Pet Avatar */}
          <button
            type="button"
            onClick={handlePetInteraction}
            title="Tap to bond with your companion"
            className="p-3 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold cursor-pointer shadow-2xs select-none"
          >
            <PixelPetSvg
              speciesId={primaryPet.speciesId}
              stage={stage}
              mood={moodStatus.mood}
              size={92}
            />
          </button>
          <span className="text-[10px] text-ui-text-faded mt-1 flex items-center gap-1">
            <FaPaw size={9} /> Tap to bond (+5 Bond)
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
              className="h-full bg-ui-accent rounded-full"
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
            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs select-none ${
              treatsCount > 0 && primaryPet.vitality < 100
                ? "bg-ui-bold text-ui-text-inverse hover:opacity-90"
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
    </>
  );
};

export default PetCompanionWidget;

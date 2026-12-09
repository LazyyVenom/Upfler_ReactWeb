import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { usePetStore } from "../store/petStore";
import { useDailyPetVisit, usePetActions } from "../hooks/usePetActions";
import {
  getStageFromLevel,
  getRequiredXpForLevel,
  calculatePetMood,
  bondCooldownMinutes,
} from "../data/petSpecies";
import PixelPetSvg from "./PixelPetSvg";
import { PetQuoteBubble } from "./PetQuoteBubble";
import { Badge } from "@/shared/components/Badge";
import {
  FaHeart,
  FaDrumstickBite,
  FaBrain,
  FaPaw,
  FaChevronDown,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export const FloatingPetCompanion: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const species = usePetStore((s) => s.species);
  const quote = usePetStore((s) => s.quote);
  const anim = usePetStore((s) => s.anim);
  const { feed, interact } = usePetActions();
  useDailyPetVisit();

  const [isExpanded, setIsExpanded] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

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

  const speciesTitle = species.find((sp) => sp.id === primaryPet.speciesId)?.title;
  const cooldown = bondCooldownMinutes(primaryPet);
  const stage = getStageFromLevel(primaryPet.level);
  const activeAnim = anim?.petId === primaryPet.id ? anim.kind : undefined;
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
    void interact(primaryPet.id);
  };

  const handleFeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (treatsCount <= 0 || primaryPet.vitality >= 100) return;
    void feed(primaryPet.id);
  };

  return (
    <>
      <div ref={cardRef} className="fixed bottom-above-tabbar right-3 sm:right-5 lg:bottom-5 z-30 select-none">
        {!isExpanded && (
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="w-12 h-12 sm:w-14 sm:h-14 lg:w-18 lg:h-18 rounded-2xl border-2 border-ui-accent bg-ui-surface-raised shadow-xl hover:shadow-2xl cursor-pointer flex items-center justify-center p-2 select-none"
            title={primaryPet.nickname}
          >
            <div className="w-full h-full flex items-center justify-center overflow-hidden">
              <PixelPetSvg
                speciesId={primaryPet.speciesId}
                stage={stage}
                mood={moodStatus.mood}
                anim={activeAnim}
                size={56}
              />
            </div>
          </button>
        )}

        {isExpanded && (
          <div className="w-80 sm:w-88 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xl p-4 flex flex-col gap-3 text-center">
            <div className="flex items-center justify-between w-full pb-2 border-b border-ui-border">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-ui-text-heading">
                  {primaryPet.nickname}
                </span>
                <Badge variant="accent-subtle" size="xs">
                  {stageLabels[stage]}
                </Badge>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  to="/pets"
                  onClick={() => setIsExpanded(false)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-ui-text-muted hover:text-ui-accent cursor-pointer px-2.5 py-1 rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover shadow-2xs"
                  title="Open full /pets habitat page"
                >
                  <span>Habitat</span>
                  <FaArrowUpRightFromSquare size={9} />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="p-1 text-ui-text-muted hover:text-ui-text cursor-pointer rounded-lg hover:bg-ui-hover"
                  title="Minimize"
                >
                  <FaChevronDown size={12} />
                </button>
              </div>
            </div>

            <PetQuoteBubble quote={quote} compact />

            <div className="flex items-center justify-between gap-1 px-1">
              <span
                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md border uppercase tracking-wider ${moodStatus.badgeClass}`}
              >
                {moodStatus.label}
              </span>
              <span className="text-[10px] text-ui-text-faded">
                {speciesTitle}
              </span>
            </div>

            <div className="relative flex flex-col items-center justify-center my-1">
              <button
                type="button"
                onClick={handlePetInteraction}
                title="Tap to bond"
                className="p-3 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold cursor-pointer shadow-2xs select-none"
              >
                <PixelPetSvg
                  speciesId={primaryPet.speciesId}
                  stage={stage}
                  mood={moodStatus.mood}
                  anim={activeAnim}
                  size={88}
                />
              </button>
              <span className="text-[10px] text-ui-text-faded mt-1 flex items-center gap-1">
                <FaPaw size={9} />{" "}
                {cooldown > 0 ? `Bond again in ${cooldown}m` : "Tap to bond (+5 Bond)"}
              </span>
            </div>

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

            <div className="grid grid-cols-4 gap-1 w-full">
              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Bond: Increases with visits and petting"
              >
                <FaHeart size={11} className="text-ui-danger" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.bondPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Bond</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Vitality: Kept high through daily feeding"
              >
                <FaDrumstickBite size={11} className="text-ui-warning" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.vitality}%
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Vitality</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Wisdom: Increases with completed tasks"
              >
                <FaBrain size={11} className="text-ui-info" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.wisdomPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Wisdom</span>
              </div>

              <div
                className="p-1.5 rounded-lg border border-ui-border bg-ui-surface flex flex-col items-center gap-0.5"
                title="Spirit: Increases with habits and focus sessions"
              >
                <IoSparkles size={11} className="text-ui-accent" />
                <span className="text-[10px] font-bold text-ui-text">
                  {primaryPet.spiritPoints}
                </span>
                <span className="text-[8px] text-ui-text-muted uppercase">Spirit</span>
              </div>
            </div>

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
                <FaDrumstickBite size={12} className="text-ui-warning" />
                <span>
                  {primaryPet.vitality >= 100
                    ? "Fully Fed Today (100%)"
                    : `Feed Treat (${treatsCount} left)`}
                </span>
              </button>
            </div>

            <div className="w-full pt-0.5">
              <Link
                to="/pets"
                onClick={() => setIsExpanded(false)}
                className="w-full py-1.5 px-3 rounded-xl text-[11px] font-medium text-ui-text-muted hover:text-ui-text bg-ui-surface border border-ui-border flex items-center justify-center gap-1.5 cursor-pointer hover:bg-ui-hover"
              >
                <span>Open Sanctuary &amp; Evolution Page</span>
                <FaArrowUpRightFromSquare size={9} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FloatingPetCompanion;

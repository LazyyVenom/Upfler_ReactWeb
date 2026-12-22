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

  const cardRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<{ left: number; bottom: number } | null>(null);
  const isExpanded = anchor !== null;
  const toggleExpanded = () => {
    if (anchor) {
      setAnchor(null);
      return;
    }
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setAnchor({ left: rect.right + 12, bottom: Math.max(12, window.innerHeight - rect.bottom) });
  };

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        isExpanded &&
        !cardRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setAnchor(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAnchor(null);
    }
    function close() {
      setAnchor(null);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", close);
    };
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
      <div ref={cardRef} className="w-full select-none">
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          aria-label={`${primaryPet.nickname}, ${moodStatus.label}`}
          className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-xl border bg-ui-surface-raised hover:bg-ui-hover cursor-pointer transition-colors text-left ${
            isExpanded ? "border-ui-accent" : "border-ui-border"
          }`}
        >
          <span className="w-10 h-10 shrink-0 flex items-center justify-center overflow-hidden">
            <PixelPetSvg
              speciesId={primaryPet.speciesId}
              stage={stage}
              mood={moodStatus.mood}
              anim={activeAnim}
              size={40}
            />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-ui-text truncate">{primaryPet.nickname}</span>
            <span className="text-xs text-ui-text-muted truncate">{moodStatus.label}</span>
          </span>
        </button>
      </div>

      {anchor && (
        <div
          ref={popoverRef}
          style={{ left: anchor.left, bottom: anchor.bottom }}
          className="fixed z-50 w-80 sm:w-88 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xl p-4 flex flex-col gap-3 text-center select-none"
        >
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
                onClick={() => setAnchor(null)}
                className="flex items-center gap-1 text-[11px] font-semibold text-ui-text-muted hover:text-ui-accent cursor-pointer px-2.5 py-1 rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover shadow-2xs"
                title="Open full /pets habitat page"
              >
                <span>Habitat</span>
                <FaArrowUpRightFromSquare size={9} />
              </Link>
              <button
                type="button"
                onClick={() => setAnchor(null)}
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
            <span className="text-[10px] text-ui-text-muted">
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
            <span className="text-[10px] text-ui-text-muted mt-1 flex items-center gap-1">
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
              onClick={() => setAnchor(null)}
              className="w-full py-1.5 px-3 rounded-xl text-[11px] font-medium text-ui-text-muted hover:text-ui-text bg-ui-surface border border-ui-border flex items-center justify-center gap-1.5 cursor-pointer hover:bg-ui-hover"
            >
              <span>Open Sanctuary &amp; Evolution Page</span>
              <FaArrowUpRightFromSquare size={9} />
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingPetCompanion;

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { usePetStore } from "../store/petStore";
import {
  getStageFromLevel,
  getRequiredXpForLevel,
  calculatePetMood,
  PET_SPECIES_CATALOG,
  STAGE_1_MAX_LEVEL,
  STAGE_2_MAX_LEVEL,
} from "../data/petSpecies";
import type { PetSpeciesId } from "../types/pet";
import PixelPetSvg from "./PixelPetSvg";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  FaHeart,
  FaDrumstickBite,
  FaBrain,
  FaPaw,
  FaCheck,
  FaLock,
  FaEgg,
  FaGem,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export const PetsMainSection: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const setPrimaryPet = usePetStore((s) => s.setPrimaryPet);
  const feedPet = usePetStore((s) => s.feedPet);
  const interactWithPet = usePetStore((s) => s.interactWithPet);
  const hatchNewPet = usePetStore((s) => s.hatchNewPet);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

  const [interactionToast, setInteractionToast] = useState<string | null>(null);
  const [hatchFeedback, setHatchFeedback] = useState<string | null>(null);

  if (!primaryPet) return null;

  const speciesConfig =
    PET_SPECIES_CATALOG[primaryPet.speciesId] || PET_SPECIES_CATALOG.fox;
  const stage = getStageFromLevel(primaryPet.level);
  const requiredXp = getRequiredXpForLevel(primaryPet.level);
  const moodStatus = calculatePetMood(primaryPet);
  const xpPercent = Math.min(100, Math.round((primaryPet.xp / requiredXp) * 100));

  const allSpeciesIds = Object.keys(PET_SPECIES_CATALOG) as PetSpeciesId[];

  const stageLabels = {
    baby: "Baby",
    companion: "Companion",
    awakened: "Awakened",
  };

  const handlePetInteraction = () => {
    const result = interactWithPet(primaryPet.id);
    setInteractionToast(result.luckyTreatFound ? "+1 Treat Found" : "+5 Bond");
    setTimeout(() => setInteractionToast(null), 1500);
  };

  const handleFeed = () => {
    if (treatsCount <= 0 || primaryPet.vitality >= 100) return;
    const success = feedPet(primaryPet.id);
    if (success) {
      setInteractionToast("+50 Pet XP");
      setTimeout(() => setInteractionToast(null), 1500);
    }
  };

  const handleAdoptPet = (speciesId: PetSpeciesId) => {
    const config = PET_SPECIES_CATALOG[speciesId];
    if (treatsCount < 3) {
      setHatchFeedback("Need at least 3 treats to adopt a new companion.");
      setTimeout(() => setHatchFeedback(null), 2000);
      return;
    }

    usePetStore.getState().addTreats(-3);
    const newPet = hatchNewPet(speciesId, config.name);
    setPrimaryPet(newPet.id);
    setHatchFeedback(`Welcome, ${config.name}! Set as active companion.`);
    setTimeout(() => setHatchFeedback(null), 2500);
  };

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title="Companions & Sanctuary"
        actions={
          <div className="flex items-center gap-2">
            <Link
              to="/treasures"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-accent/30 bg-ui-accent/10 hover:bg-ui-accent/20 text-ui-accent text-xs font-bold transition-colors shadow-2xs"
            >
              <FaGem size={12} />
              <span>Treasure Vault</span>
            </Link>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface-raised shadow-2xs">
              <FaDrumstickBite size={13} className="text-ui-warning" />
              <span className="text-xs font-bold text-ui-text">
                {treatsCount} Treats Available
              </span>
            </div>
          </div>
        }
      />

      {hatchFeedback && (
        <div className="p-3 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-xs font-bold text-ui-accent text-center">
          {hatchFeedback}
        </div>
      )}

      {/* ─── HERO STAGE: Active Primary Companion ─── */}
      <section className="flex flex-col gap-5 p-5 sm:p-6 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xs relative">
        {/* Top Header Row */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-ui-border">
          <div className="flex items-center gap-2.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: speciesConfig.palette.primary }}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-ui-text-muted">
              Active Primary Companion
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border uppercase tracking-wider ${moodStatus.badgeClass}`}
            >
              {moodStatus.label}
            </span>
            <span className="text-xs font-bold text-ui-accent px-2 py-0.5 rounded-lg bg-ui-accent/10 border border-ui-accent/20">
              {stageLabels[stage]} Form
            </span>
          </div>
        </div>

        {/* Hero Interactive Stage Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left: Pixel Art Canvas (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl border border-ui-border bg-ui-surface-inset relative group shadow-inner min-h-[220px]">
            {/* Feedback Toast */}
            {interactionToast && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-bold text-ui-accent bg-ui-surface px-2.5 py-1 rounded-md border border-ui-border shadow-xs">
                {interactionToast}
              </div>
            )}

            {/* Pet Sprite */}
            <button
              type="button"
              onClick={handlePetInteraction}
              className="p-2 cursor-pointer select-none"
              title="Click to bond with your companion"
            >
              <PixelPetSvg
                speciesId={primaryPet.speciesId}
                stage={stage}
                mood={moodStatus.mood}
                size={140}
              />
            </button>

            <span className="text-xs text-ui-text-muted mt-2 flex items-center gap-1.5 font-medium">
              <FaPaw size={11} className="text-ui-accent" /> Tap to bond (+5 Bond)
            </span>
          </div>

          {/* Right: Companion Details & Controls (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-4 text-left">
            {/* Title & Lore */}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-ui-text-heading">
                  {primaryPet.nickname}
                </h2>
                <span className="text-xs text-ui-text-muted font-medium">
                  ({speciesConfig.name})
                </span>
              </div>
              <p className="text-xs text-ui-text-muted mt-0.5 leading-relaxed">
                {speciesConfig.title} &bull; {speciesConfig.description}
              </p>
            </div>

            {/* Level & XP Progress Bar */}
            <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-ui-text flex items-center gap-1.5">
                  Level {primaryPet.level}
                </span>
                <span className="text-ui-text-muted font-medium text-[11px]">
                  {primaryPet.xp} / {requiredXp} XP ({xpPercent}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-ui-surface-inset overflow-hidden border border-ui-border">
                <div
                  className="h-full bg-ui-accent rounded-full"
                  style={{ width: `${Math.max(xpPercent, 4)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-ui-text-faded">
                <span>
                  {primaryPet.level < 10
                    ? `Next evolution at Level ${STAGE_1_MAX_LEVEL + 1}`
                    : primaryPet.level < 25
                    ? `Awakened evolution at Level ${STAGE_2_MAX_LEVEL + 1}`
                    : "Max Awakened Form"}
                </span>
                <span>+50 XP per meal</span>
              </div>
            </div>

            {/* 4 Attributes Grid */}
            <div className="grid grid-cols-4 gap-2">
              <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5 shadow-2xs">
                <FaHeart size={13} className="text-ui-danger" />
                <span className="text-xs font-bold text-ui-text">
                  {primaryPet.bondPoints}
                </span>
                <span className="text-[9px] text-ui-text-muted uppercase">Bond</span>
              </div>

              <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5 shadow-2xs">
                <FaDrumstickBite size={13} className="text-ui-warning" />
                <span className="text-xs font-bold text-ui-text">
                  {primaryPet.vitality}%
                </span>
                <span className="text-[9px] text-ui-text-muted uppercase">Vitality</span>
              </div>

              <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5 shadow-2xs">
                <FaBrain size={13} className="text-ui-info" />
                <span className="text-xs font-bold text-ui-text">
                  {primaryPet.wisdomPoints}
                </span>
                <span className="text-[9px] text-ui-text-muted uppercase">Wisdom</span>
              </div>

              <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5 shadow-2xs">
                <IoSparkles size={13} className="text-ui-accent" />
                <span className="text-xs font-bold text-ui-text">
                  {primaryPet.spiritPoints}
                </span>
                <span className="text-[9px] text-ui-text-muted uppercase">Spirit</span>
              </div>
            </div>

            {/* Feed Treat CTA */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleFeed}
                disabled={treatsCount <= 0 || primaryPet.vitality >= 100}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs select-none ${
                  treatsCount > 0 && primaryPet.vitality < 100
                    ? "bg-ui-bold text-ui-text-inverse hover:opacity-90"
                    : "bg-ui-surface border border-ui-border text-ui-text-muted cursor-not-allowed opacity-60"
                }`}
              >
                <FaDrumstickBite size={13} className="text-ui-warning" />
                <span>
                  {primaryPet.vitality >= 100
                    ? "Fully Fed Today (100% Vitality)"
                    : `Feed Treat (${treatsCount} available)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: Companion Roster & Sanctuary ─── */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ui-text-heading uppercase tracking-wider">
            Your Sanctuary Roster ({userPets.length}/{allSpeciesIds.length})
          </h3>
          <span className="text-xs text-ui-text-muted">
            Switch your active companion or adopt new species
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Owned Companions */}
          {userPets.map((pet) => {
            const config =
              PET_SPECIES_CATALOG[pet.speciesId] || PET_SPECIES_CATALOG.fox;
            const petStage = getStageFromLevel(pet.level);
            const isPrimary = pet.isPrimary;

            return (
              <div
                key={pet.id}
                className={`flex flex-col gap-3 p-4 rounded-2xl border ${
                  isPrimary
                    ? "border-ui-accent bg-ui-surface-raised shadow-xs ring-1 ring-ui-accent/30"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ui-text-heading truncate">
                    {pet.nickname}
                  </span>
                  <span className="text-[10px] font-bold text-ui-accent px-2 py-0.5 rounded-md bg-ui-accent/10 border border-ui-accent/20 capitalize shrink-0">
                    {petStage}
                  </span>
                </div>

                {/* Sprite Display */}
                <div className="w-full h-28 rounded-xl bg-ui-surface-inset border border-ui-border flex items-center justify-center p-2">
                  <PixelPetSvg
                    speciesId={pet.speciesId}
                    stage={petStage}
                    mood="content"
                    size={72}
                  />
                </div>

                {/* Level & Perk */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ui-text">
                      Level {pet.level}
                    </span>
                    <span className="text-[10px] text-ui-text-muted">
                      {pet.bondPoints} Bond &bull; {pet.vitality}% Vitality
                    </span>
                  </div>
                  <p className="text-[11px] text-ui-text-muted leading-tight line-clamp-2">
                    {config.perk}
                  </p>
                </div>

                {/* Card Action Button */}
                <div className="pt-1 mt-auto">
                  {isPrimary ? (
                    <div className="w-full py-1.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-ui-accent text-xs font-bold text-center flex items-center justify-center gap-1.5 select-none">
                      <FaCheck size={11} />
                      <span>Active Companion</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPrimaryPet(pet.id)}
                      className="w-full py-1.5 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold text-ui-text text-xs font-semibold cursor-pointer shadow-2xs"
                    >
                      Make Primary
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Unlocked / Adoptable Species */}
          {allSpeciesIds
            .filter((sid) => !userPets.some((up) => up.speciesId === sid))
            .map((speciesId) => {
              const config = PET_SPECIES_CATALOG[speciesId];
              return (
                <div
                  key={speciesId}
                  className="flex flex-col gap-3 p-4 rounded-2xl border border-dashed border-ui-border bg-ui-surface-inset opacity-85"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaLock size={11} className="text-ui-text-muted" />
                      <span className="text-sm font-semibold text-ui-text">
                        {config.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-ui-text-muted">
                      {config.title}
                    </span>
                  </div>

                  <div className="w-full h-28 rounded-xl bg-ui-surface border border-ui-border flex items-center justify-center p-2">
                    <PixelPetSvg
                      speciesId={speciesId}
                      stage="baby"
                      mood="content"
                      size={60}
                      className="opacity-40 grayscale"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="text-[11px] text-ui-text-muted line-clamp-2">
                      {config.perk}
                    </p>
                  </div>

                  <div className="pt-1 mt-auto">
                    <button
                      type="button"
                      onClick={() => handleAdoptPet(speciesId)}
                      disabled={treatsCount < 3}
                      className={`w-full py-1.5 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 ${
                        treatsCount >= 3
                          ? "bg-ui-bold text-ui-text-inverse hover:opacity-90 shadow-2xs"
                          : "bg-ui-surface border border-ui-border text-ui-text-muted opacity-50 cursor-not-allowed"
                      }`}
                    >
                      <FaEgg size={11} />
                      <span>Adopt (3 Treats)</span>
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </>
  );
};

export default PetsMainSection;

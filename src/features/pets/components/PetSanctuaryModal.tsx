import React, { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "@/shared/components/Modal/Modal";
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
import {
  FaHeart,
  FaDrumstickBite,
  FaBrain,
  FaPaw,
  FaCheck,
  FaEgg,
  FaGem,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";
import { useTreasureStore } from "@/features/treasure";

interface PetSanctuaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PetSanctuaryModal: React.FC<PetSanctuaryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const setPrimaryPet = usePetStore((s) => s.setPrimaryPet);
  const hatchNewPet = usePetStore((s) => s.hatchNewPet);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];
  const [selectedPetId, setSelectedPetId] = useState<string>(
    primaryPet?.id || userPets[0]?.id
  );
  const [hatchFeedback, setHatchFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedPet =
    userPets.find((p) => p.id === selectedPetId) || primaryPet || userPets[0];

  const allSpeciesIds = Object.keys(PET_SPECIES_CATALOG) as PetSpeciesId[];

  const handleMakePrimary = (petId: string) => {
    setPrimaryPet(petId);
    setSelectedPetId(petId);
  };

  const handleAdoptPet = (speciesId: PetSpeciesId) => {
    const config = PET_SPECIES_CATALOG[speciesId];
    const petCardCount = useTreasureStore.getState().cardCounts[`pet_${speciesId}`] || 0;
    const isUnlockedViaCards = petCardCount >= 4;

    if (!isUnlockedViaCards && treatsCount < 3) {
      setHatchFeedback("Need 4 Pet Cards from Treasure Chests or 3 treats to welcome a new companion!");
      setTimeout(() => setHatchFeedback(null), 2500);
      return;
    }

    if (!isUnlockedViaCards) {
      usePetStore.getState().addTreats(-3);
    }
    const newPet = hatchNewPet(speciesId, config.name);
    setSelectedPetId(newPet.id);
    setHatchFeedback(
      isUnlockedViaCards
        ? `Summoned ${config.name} with 4 Cards!`
        : `Welcome, ${config.name}!`
    );
    setTimeout(() => setHatchFeedback(null), 3000);
  };

  return (
    <Modal
      onClose={onClose}
      label="Pet Sanctuary"
      className="max-w-2xl w-full text-left"
    >
      <div className="flex flex-col gap-5 text-left">
        {/* Header Banner */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-ui-border">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-ui-accent shrink-0">
              <FaPaw size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-ui-text-heading">
                Pet Sanctuary
              </h3>
              <p className="text-xs text-ui-text-muted">
                Manage your companion roster, evolve stages through daily care, and switch your active pet.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/treasures"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-accent/30 bg-ui-accent/10 hover:bg-ui-accent/20 text-ui-accent text-xs font-bold transition-colors shadow-2xs"
              title="Open Treasure Vault to collect pet companion cards"
            >
              <FaGem size={12} />
              <span>Treasures</span>
            </Link>
            {/* Treats inventory badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface-raised shadow-2xs">
              <FaDrumstickBite size={12} className="text-ui-warning" />
              <span className="text-xs font-bold text-ui-text">
                {treatsCount} Treats
              </span>
            </div>
          </div>
        </div>

        {hatchFeedback && (
          <div className="p-2.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-xs font-bold text-ui-accent text-center">
            {hatchFeedback}
          </div>
        )}

        {/* 2-Column Layout: Left Roster Selection / Right Deep Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Left Column: Pet Cards List (5 Cols) */}
          <div className="md:col-span-5 flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ui-text-muted px-1">
              Your Companions ({userPets.length}/{allSpeciesIds.length})
            </span>

            {/* Owned Pets */}
            {userPets.map((pet) => {
              const petStage = getStageFromLevel(pet.level);
              const isSelected = pet.id === selectedPet?.id;

              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => setSelectedPetId(pet.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer select-none ${
                    isSelected
                      ? "border-ui-bold bg-ui-surface-raised shadow-xs"
                      : "border-ui-border bg-ui-surface hover:border-ui-border-bold"
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-ui-surface-inset border border-ui-border flex items-center justify-center shrink-0 p-1">
                    <PixelPetSvg
                      speciesId={pet.speciesId}
                      stage={petStage}
                      mood="content"
                      size={40}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="text-xs font-bold text-ui-text-heading truncate">
                        {pet.nickname}
                      </span>
                      {pet.isPrimary && (
                        <span className="text-[9px] font-bold text-ui-accent px-1.5 py-0.2 rounded-md bg-ui-accent/10 border border-ui-accent/20 shrink-0">
                          Primary
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-ui-text-muted block">
                      Level {pet.level} &bull;{" "}
                      <span className="capitalize">{petStage}</span>
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Unlocked / Adoptable Species */}
            {allSpeciesIds
              .filter((sid) => !userPets.some((up) => up.speciesId === sid))
              .map((speciesId) => {
                const config = PET_SPECIES_CATALOG[speciesId];
                const cardCount =
                  useTreasureStore.getState().cardCounts[`pet_${speciesId}`] || 0;
                const isCardsUnlocked = cardCount >= 4;

                return (
                  <div
                    key={speciesId}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${
                      isCardsUnlocked
                        ? "border-ui-accent/40 bg-ui-accent/5"
                        : "border-dashed border-ui-border bg-ui-surface-inset opacity-85"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-ui-surface border border-ui-border flex items-center justify-center shrink-0 text-ui-text-muted">
                        <PixelPetSvg
                          speciesId={speciesId}
                          stage="baby"
                          mood="content"
                          size={32}
                          className={isCardsUnlocked ? "" : "grayscale opacity-60"}
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-ui-text truncate flex items-center gap-1">
                          <span>{config.name}</span>
                          {isCardsUnlocked && (
                            <span className="text-[9px] font-bold text-ui-accent">Ready</span>
                          )}
                        </span>
                        <span className="text-[9px] text-ui-text-muted truncate">
                          {isCardsUnlocked
                            ? "Unlocked via 4 Cards!"
                            : `${cardCount}/4 Cards`}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdoptPet(speciesId)}
                      disabled={!isCardsUnlocked && treatsCount < 3}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                        isCardsUnlocked
                          ? "bg-ui-accent text-ui-accent-contrast hover:bg-ui-accent-hover shadow-xs font-black"
                          : treatsCount >= 3
                          ? "bg-ui-bold text-ui-text-inverse hover:opacity-90 shadow-2xs"
                          : "bg-ui-surface border border-ui-border text-ui-text-muted opacity-50 cursor-not-allowed"
                      }`}
                      title={
                        isCardsUnlocked
                          ? "Summon with 4 Cards"
                          : treatsCount >= 3
                          ? "Adopt with 3 treats"
                          : "Need 4 cards or 3 treats"
                      }
                    >
                      {isCardsUnlocked ? (
                        <>
                          <IoSparkles size={10} />
                          <span>Summon (Free)</span>
                        </>
                      ) : (
                        <>
                          <FaEgg size={10} />
                          <span>Adopt (3 Treats)</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
          </div>

          {/* Right Column: Selected Pet Deep Inspect (7 Cols) */}
          {selectedPet && (
            <div className="md:col-span-7 flex flex-col gap-3 p-4 rounded-2xl border border-ui-border bg-ui-surface-raised">
              {/* Pet Title & Primary Button */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-ui-text-heading">
                    {selectedPet.nickname}
                  </h4>
                  <span className="text-[11px] text-ui-text-muted">
                    {PET_SPECIES_CATALOG[selectedPet.speciesId]?.title}
                  </span>
                </div>

                {selectedPet.isPrimary ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ui-accent px-2.5 py-1 rounded-lg bg-ui-accent/10 border border-ui-accent/20">
                    <FaCheck size={10} /> Active Companion
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMakePrimary(selectedPet.id)}
                    className="px-3 py-1 text-xs font-semibold rounded-lg bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-all cursor-pointer shadow-2xs"
                  >
                    Set as Primary
                  </button>
                )}
              </div>

              {/* Large Pixel Art Visual Stage Display */}
              <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-ui-border bg-ui-surface relative">
                <PixelPetSvg
                  speciesId={selectedPet.speciesId}
                  stage={getStageFromLevel(selectedPet.level)}
                  mood={calculatePetMood(selectedPet).mood}
                  size={100}
                />
                <span className="text-[11px] font-bold text-ui-text-heading mt-1 capitalize">
                  Stage: {getStageFromLevel(selectedPet.level)} Form
                </span>
                <span className="text-[10px] text-ui-text-faded">
                  {selectedPet.level < 10
                    ? `Evolves to Companion at Level ${STAGE_1_MAX_LEVEL + 1}`
                    : selectedPet.level < 25
                    ? `Evolves to Awakened at Level ${STAGE_2_MAX_LEVEL + 1}`
                    : "Maximum Evolution Achieved"}
                </span>
              </div>

              {/* Level & XP Progression */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-ui-text">
                    Level {selectedPet.level}
                  </span>
                  <span className="text-ui-text-muted font-medium text-[10px]">
                    {selectedPet.xp} / {getRequiredXpForLevel(selectedPet.level)} XP
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-ui-surface-inset overflow-hidden border border-ui-border">
                  <div
                    className="h-full bg-ui-accent transition-all duration-500 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          6,
                          Math.round(
                            (selectedPet.xp /
                              getRequiredXpForLevel(selectedPet.level)) *
                              100
                          )
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* 4 Attributes Grid */}
              <div className="grid grid-cols-4 gap-1.5">
                <div className="p-2 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5">
                  <FaHeart size={12} className="text-ui-danger" />
                  <span className="text-xs font-bold text-ui-text">
                    {selectedPet.bondPoints}
                  </span>
                  <span className="text-[9px] text-ui-text-muted uppercase">
                    Bond
                  </span>
                </div>

                <div className="p-2 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5">
                  <FaDrumstickBite size={12} className="text-ui-warning" />
                  <span className="text-xs font-bold text-ui-text">
                    {selectedPet.vitality}%
                  </span>
                  <span className="text-[9px] text-ui-text-muted uppercase">
                    Vitality
                  </span>
                </div>

                <div className="p-2 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5">
                  <FaBrain size={12} className="text-ui-info" />
                  <span className="text-xs font-bold text-ui-text">
                    {selectedPet.wisdomPoints}
                  </span>
                  <span className="text-[9px] text-ui-text-muted uppercase">
                    Wisdom
                  </span>
                </div>

                <div className="p-2 rounded-xl border border-ui-border bg-ui-surface flex flex-col items-center text-center gap-0.5">
                  <IoSparkles size={12} className="text-ui-accent" />
                  <span className="text-xs font-bold text-ui-text">
                    {selectedPet.spiritPoints}
                  </span>
                  <span className="text-[9px] text-ui-text-muted uppercase">
                    Spirit
                  </span>
                </div>
              </div>

              {/* Specialty Perk */}
              <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface-inset text-left flex items-start gap-2">
                <IoSparkles size={13} className="text-ui-accent shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-ui-text-heading">
                    Companion Perk
                  </span>
                  <p className="text-[11px] text-ui-text-muted leading-tight">
                    {PET_SPECIES_CATALOG[selectedPet.speciesId]?.perk}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-ui-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-ui-surface border border-ui-border hover:bg-ui-hover text-ui-text transition-colors cursor-pointer"
          >
            Close Sanctuary
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PetSanctuaryModal;

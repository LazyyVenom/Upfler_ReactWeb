import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePetStore } from "../store/petStore";
import { usePetActions } from "../hooks/usePetActions";
import { useToastStore } from "@/shared/store/toastStore";
import { useTreasureStore } from "@/features/treasure";
import {
  getStageFromLevel,
  getRequiredXpForLevel,
  calculatePetMood,
  bondCooldownMinutes,
  PET_SPECIES_CATALOG,
  STAGE_1_MAX_LEVEL,
  STAGE_2_MAX_LEVEL,
} from "../data/petSpecies";
import type { PetSpeciesId, UserPet } from "../types/pet";
import PixelPetSvg from "./PixelPetSvg";
import { PetQuoteBubble } from "./PetQuoteBubble";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Badge } from "@/shared/components/Badge";
import {
  FaHeart,
  FaDrumstickBite,
  FaBrain,
  FaPaw,
  FaCheck,
  FaLock,
  FaEgg,
  FaGem,
  FaPen,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

const PetNickname: React.FC<{ pet: UserPet }> = ({ pet }) => {
  const renamePet = usePetStore((s) => s.renamePet);
  const [draft, setDraft] = useState<string | null>(null);
  const editingRef = useRef(false);

  const startEditing = () => {
    editingRef.current = true;
    setDraft(pet.nickname);
  };

  const cancel = () => {
    editingRef.current = false;
    setDraft(null);
  };

  const save = async () => {
    if (!editingRef.current || draft === null) return;
    editingRef.current = false;
    const nickname = draft.trim();
    setDraft(null);
    if (!nickname || nickname === pet.nickname) return;
    const ok = await renamePet(pet.id, nickname);
    if (!ok) {
      const message = usePetStore.getState().error;
      if (message) useToastStore.getState().push({ text: message });
    }
  };

  if (draft !== null) {
    return (
      <input
        autoFocus
        value={draft}
        maxLength={40}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void save()}
        onKeyDown={(e) => {
          if (e.key === "Enter") void save();
          if (e.key === "Escape") cancel();
        }}
        className="text-xl font-extrabold text-ui-text-heading bg-ui-surface-inset border border-ui-border rounded-lg px-2 py-0.5 w-full max-w-60 focus:border-ui-accent focus:outline-hidden"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={startEditing}
      title="Rename"
      className="flex items-center gap-2 cursor-pointer group min-w-0"
    >
      <h2 className="text-xl font-extrabold text-ui-text-heading truncate">
        {pet.nickname}
      </h2>
      <FaPen size={11} className="text-ui-text-faded group-hover:text-ui-text-muted shrink-0" />
    </button>
  );
};

export const PetsMainSection: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);
  const setPrimaryPet = usePetStore((s) => s.setPrimaryPet);
  const error = usePetStore((s) => s.error);
  const loading = usePetStore((s) => s.loading);
  const fetchPets = usePetStore((s) => s.fetchPets);
  const species = usePetStore((s) => s.species);
  const quote = usePetStore((s) => s.quote);
  const anim = usePetStore((s) => s.anim);
  const fetchSpecies = usePetStore((s) => s.fetchSpecies);
  const adoptPet = usePetStore((s) => s.adoptPet);
  const cardCounts = useTreasureStore((s) => s.cardCounts);
  const fetchTreasure = useTreasureStore((s) => s.fetchTreasure);
  const cards = useTreasureStore((s) => s.cards);
  const fetchCatalog = useTreasureStore((s) => s.fetchCatalog);
  const { feed, interact } = usePetActions();

  useEffect(() => {
    void fetchSpecies();
    void fetchTreasure();
    void fetchCatalog();
  }, [fetchSpecies, fetchTreasure, fetchCatalog]);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];

  if (!primaryPet) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        {loading ? (
          <SkeletonList count={2} lines={3} className="max-w-md" />
        ) : (
          <span className="text-xs text-ui-text-muted">
            {error ?? "No companions yet"}
          </span>
        )}
        {!loading && (
          <button
            type="button"
            onClick={() => void fetchPets()}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text cursor-pointer"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const speciesConfig =
    PET_SPECIES_CATALOG[primaryPet.speciesId] || PET_SPECIES_CATALOG.fox;
  const primaryMeta = species.find((sp) => sp.id === primaryPet.speciesId);
  const cooldown = bondCooldownMinutes(primaryPet);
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
    void interact(primaryPet.id);
  };

  const handleFeed = () => {
    if (treatsCount <= 0 || primaryPet.vitality >= 100) return;
    void feed(primaryPet.id);
  };

  const handleAdoptPet = async (
    speciesId: PetSpeciesId,
    method: "TREATS" | "CARDS",
  ) => {
    const pet = await adoptPet(speciesId, method);
    if (pet) {
      useToastStore.getState().push({ text: `Welcome, ${pet.nickname}` });
    } else {
      const message = usePetStore.getState().error;
      if (message) useToastStore.getState().push({ text: message });
    }
  };

  return (
    <>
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

      <section className="flex flex-col gap-5 p-5 sm:p-6 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xs relative">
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
            <Badge variant="accent-subtle" size="sm">
              {stageLabels[stage]} Form
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl border border-ui-border bg-ui-surface-inset relative group shadow-inner min-h-[220px]">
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
                anim={anim?.petId === primaryPet.id ? anim.kind : undefined}
                size={140}
              />
            </button>

            {quote && (
              <div className="w-full mb-3">
                <PetQuoteBubble quote={quote} />
              </div>
            )}

            <span className="text-xs text-ui-text-muted mt-2 flex items-center gap-1.5 font-medium">
              <FaPaw size={11} className="text-ui-accent" />
              {cooldown > 0 ? `Bond again in ${cooldown}m` : "Tap to bond (+5 Bond)"}
            </span>
          </div>

          <div className="md:col-span-7 flex flex-col gap-4 text-left">
            <div>
              <div className="flex items-center gap-2">
                <PetNickname key={primaryPet.id} pet={primaryPet} />
                {primaryMeta && (
                  <span className="text-xs text-ui-text-muted font-medium shrink-0">
                    ({primaryMeta.name})
                  </span>
                )}
              </div>
              {primaryMeta && (primaryMeta.title || primaryMeta.description) && (
                <p className="text-xs text-ui-text-muted mt-0.5 leading-relaxed">
                  {[primaryMeta.title, primaryMeta.description]
                    .filter(Boolean)
                    .join(" \u2022 ")}
                </p>
              )}
              {primaryMeta?.perk && (
                <p className="text-xs text-ui-accent font-semibold mt-1">
                  {primaryMeta.perk}
                </p>
              )}
            </div>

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
                    ? "Vitality full"
                    : `Feed Treat (${treatsCount} available)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ui-text-heading uppercase tracking-wider">
            Your Sanctuary Roster ({userPets.length}/{species.length || userPets.length})
          </h3>
          <span className="text-xs text-ui-text-muted">
            Switch your active companion or adopt new species
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {userPets.map((pet) => {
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
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ui-text-heading truncate">
                    {pet.nickname}
                  </span>
                  <Badge variant="accent-subtle" size="xs" className="capitalize">
                    {petStage}
                  </Badge>
                </div>

                <div className="w-full h-28 rounded-xl bg-ui-surface-inset border border-ui-border flex items-center justify-center p-2">
                  <PixelPetSvg
                    speciesId={pet.speciesId}
                    stage={petStage}
                    mood="content"
                    animated={false}
                    size={72}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ui-text">
                      Level {pet.level}
                    </span>
                    <span className="text-[10px] text-ui-text-muted">
                      {pet.bondPoints} Bond &bull; {pet.vitality}% Vitality
                    </span>
                  </div>
                </div>

                <div className="pt-1 mt-auto">
                  {isPrimary ? (
                    <div className="w-full py-1.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-ui-accent text-xs font-bold text-center flex items-center justify-center gap-1.5 select-none">
                      <FaCheck size={11} />
                      <span>Active Companion</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void setPrimaryPet(pet.id)}
                      className="w-full py-1.5 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold text-ui-text text-xs font-semibold cursor-pointer shadow-2xs"
                    >
                      Make Primary
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {species
            .filter((meta) => !userPets.some((up) => up.speciesId === meta.id))
            .map((meta) => {
              const speciesId = meta.id;
              const isStarter = meta.starter_available;
              const unlocked = !isStarter && meta.is_unlocked;
              const canAdoptWithTreats = treatsCount >= 3 && isStarter;
              const cardId = meta.unlock_card_id;
              const cardCount = cardId ? cardCounts[cardId] || 0 : 0;
              const cardsRequired = cards.find((c) => c.id === cardId)?.requiredCount;
              return (
                <div
                  key={speciesId}
                  className="flex flex-col gap-3 p-4 rounded-2xl border border-dashed border-ui-border bg-ui-surface-inset opacity-85"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaLock size={11} className="text-ui-text-muted" />
                      <span className="text-sm font-semibold text-ui-text">
                        {meta.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-ui-text-muted">
                      {meta.title}
                    </span>
                  </div>

                  <div className="w-full h-28 rounded-xl bg-ui-surface border border-ui-border flex items-center justify-center p-2">
                    <PixelPetSvg
                      speciesId={speciesId}
                      stage="baby"
                      mood="content"
                      animated={false}
                      size={60}
                      className="opacity-40 grayscale"
                    />
                  </div>

                  {meta.description && (
                    <p className="text-[11px] text-ui-text-muted line-clamp-2">
                      {meta.description}
                    </p>
                  )}

                  <div className="pt-1 mt-auto flex flex-col gap-1.5">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => void handleAdoptPet(speciesId, "CARDS")}
                        className="w-full py-1.5 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 bg-ui-accent text-ui-accent-contrast hover:bg-ui-accent-hover shadow-2xs"
                      >
                        <IoSparkles size={11} />
                        <span>Summon</span>
                      </button>
                    ) : (
                      !isStarter &&
                      cardId && (
                        <span className="text-[10px] text-ui-text-muted text-center">
                          {cardsRequired !== undefined
                            ? `${cardCount}/${cardsRequired} Cards`
                            : `${cardCount} Cards`}
                        </span>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => void handleAdoptPet(speciesId, "TREATS")}
                      disabled={!canAdoptWithTreats}
                      className={`w-full py-1.5 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 ${
                        canAdoptWithTreats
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

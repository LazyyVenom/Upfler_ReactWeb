import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { usePetStore } from "../store/petStore";
import {
  PET_SPECIES_CATALOG,
  getStageFromLevel,
  STAGE_1_MAX_LEVEL,
  STAGE_2_MAX_LEVEL,
} from "../data/petSpecies";
import {
  FaDrumstickBite,
  FaCircleCheck,
  FaArrowTrendUp,
  FaJar,
  FaHeart,
  FaBrain,
  FaCrown,
  FaShieldHalved,
  FaEgg,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export const PetsRightSection: React.FC = () => {
  const userPets = usePetStore((s) => s.userPets);
  const treatsCount = usePetStore((s) => s.treatsCount);

  const primaryPet = userPets.find((p) => p.isPrimary) || userPets[0];
  const speciesConfig = primaryPet
    ? PET_SPECIES_CATALOG[primaryPet.speciesId]
    : null;
  const stage = primaryPet ? getStageFromLevel(primaryPet.level) : "baby";

  return (
    <>
      {/* Active Companion Perk Widget */}
      <RightSideWrapper heading="Active Companion Perk">
        <div className="flex flex-col gap-3 p-1">
          {primaryPet && speciesConfig ? (
            <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <IoSparkles className="text-ui-accent" size={14} />
                <span className="text-xs font-bold text-ui-text-heading">
                  {speciesConfig.name} &bull; <span className="capitalize">{stage}</span>
                </span>
              </div>
              <p className="text-xs text-ui-text font-medium leading-relaxed">
                {speciesConfig.perk}
              </p>
              <div className="pt-1.5 border-t border-ui-border flex items-center justify-between text-[10px] text-ui-text-muted">
                <span>Bond: {primaryPet.bondPoints} ❤️</span>
                <span>Vitality: {primaryPet.vitality}% 🍖</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ui-text-muted">No primary companion equipped.</p>
          )}
        </div>
      </RightSideWrapper>

      {/* Treats Stash & Earning Guide */}
      <RightSideWrapper heading="Treats & Food Stash">
        <div className="flex flex-col gap-3 p-1 text-left">
          <div className="flex items-center justify-between p-3 rounded-xl border border-ui-border bg-ui-surface">
            <div className="flex items-center gap-2">
              <FaDrumstickBite className="text-amber-500" size={16} />
              <span className="text-xs font-bold text-ui-text">Available Treats</span>
            </div>
            <span className="text-sm font-extrabold text-ui-text-heading">
              {treatsCount}
            </span>
          </div>

          <div className="flex flex-col gap-2 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ui-text-muted">
              How to Earn Treats
            </span>

            <div className="flex items-start gap-2 p-2 rounded-lg bg-ui-surface border border-ui-border">
              <FaCircleCheck className="text-emerald-500 shrink-0 mt-0.5" size={12} />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text text-[11px]">
                  Complete Tasks
                </span>
                <span className="text-[10px] text-ui-text-muted">
                  +1 Treat &amp; +15 Pet XP per task
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 rounded-lg bg-ui-surface border border-ui-border">
              <FaArrowTrendUp className="text-ui-accent shrink-0 mt-0.5" size={12} />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text text-[11px]">
                  Log Daily Habits
                </span>
                <span className="text-[10px] text-ui-text-muted">
                  +2 Treats &amp; +25 Pet XP per habit
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 rounded-lg bg-ui-surface border border-ui-border">
              <FaJar className="text-amber-500 shrink-0 mt-0.5" size={12} />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text text-[11px]">
                  Seal 50-Task Jar
                </span>
                <span className="text-[10px] text-ui-text-muted">
                  +10 Treats &amp; +100 Pet XP milestone
                </span>
              </div>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      {/* Evolution Milestones */}
      <RightSideWrapper heading="Evolution Stages">
        <div className="flex flex-col gap-2.5 p-1 text-left">
          {/* Baby */}
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-ui-border bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaEgg size={12} className="text-amber-500" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-ui-text-heading">Baby Form</span>
                <span className="text-[9px] font-semibold text-ui-text-muted">
                  Lvl 1 &ndash; {STAGE_1_MAX_LEVEL}
                </span>
              </div>
              <span className="text-[10px] text-ui-text-muted mt-0.5">
                Cute hatchling/pup with basic bonding wiggles.
              </span>
            </div>
          </div>

          {/* Companion */}
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-ui-border bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaShieldHalved size={12} className="text-sky-500" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-ui-text-heading">Companion Form</span>
                <span className="text-[9px] font-semibold text-ui-text-muted">
                  Lvl {STAGE_1_MAX_LEVEL + 1} &ndash; {STAGE_2_MAX_LEVEL}
                </span>
              </div>
              <span className="text-[10px] text-ui-text-muted mt-0.5">
                Full-grown adult sprite with active species passive perk.
              </span>
            </div>
          </div>

          {/* Awakened */}
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-ui-border bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaCrown size={12} className="text-ui-accent" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-ui-text-heading">Awakened Form</span>
                <span className="text-[9px] font-semibold text-ui-accent font-mono">
                  Lvl {STAGE_2_MAX_LEVEL + 1}+
                </span>
              </div>
              <span className="text-[10px] text-ui-text-muted mt-0.5">
                Celestial aura, particle halos, and maximized attribute scaling.
              </span>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      {/* Attribute Care System */}
      <RightSideWrapper heading="Attribute Care System">
        <div className="flex flex-col gap-2 p-1 text-left text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-ui-surface border border-ui-border">
            <div className="flex items-center gap-2">
              <FaHeart size={12} className="text-rose-500" />
              <span className="font-semibold text-ui-text text-[11px]">Bond</span>
            </div>
            <span className="text-[10px] text-ui-text-muted">Daily Petting &amp; Visits</span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-ui-surface border border-ui-border">
            <div className="flex items-center gap-2">
              <FaDrumstickBite size={12} className="text-amber-500" />
              <span className="font-semibold text-ui-text text-[11px]">Vitality</span>
            </div>
            <span className="text-[10px] text-ui-text-muted">Daily Food &amp; Feeding</span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-ui-surface border border-ui-border">
            <div className="flex items-center gap-2">
              <FaBrain size={12} className="text-sky-500" />
              <span className="font-semibold text-ui-text text-[11px]">Wisdom</span>
            </div>
            <span className="text-[10px] text-ui-text-muted">Completed Tasks</span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-ui-surface border border-ui-border">
            <div className="flex items-center gap-2">
              <IoSparkles size={12} className="text-purple-500" />
              <span className="font-semibold text-ui-text text-[11px]">Spirit</span>
            </div>
            <span className="text-[10px] text-ui-text-muted">Active Habit Streaks</span>
          </div>
        </div>
      </RightSideWrapper>
    </>
  );
};

export default PetsRightSection;

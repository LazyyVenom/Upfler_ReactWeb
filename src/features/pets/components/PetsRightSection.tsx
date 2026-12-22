import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { STAGE_1_MAX_LEVEL, STAGE_2_MAX_LEVEL } from "../data/petSpecies";
import {
  FaDrumstickBite,
  FaCircleCheck,
  FaArrowTrendUp,
  FaHeart,
  FaBrain,
  FaCrown,
  FaShieldHalved,
  FaEgg,
  FaStopwatch,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export const PetsRightSection: React.FC = () => {
  return (
    <>
      <RightSideWrapper heading="Earn treats">
        <div className="flex flex-col gap-2 p-1 text-left text-xs">
          <div className="flex items-start gap-2 py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <FaCircleCheck className="text-ui-text-muted shrink-0 mt-0.5" size={12} />
            <div className="flex flex-col">
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">
                Complete Tasks
              </span>
              <span className="text-[11px] lg:text-[10px] text-ui-text-muted">
                +1 Treat &amp; +15 Pet XP per task
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <FaArrowTrendUp className="text-ui-accent shrink-0 mt-0.5" size={12} />
            <div className="flex flex-col">
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">
                Log Daily Habits
              </span>
              <span className="text-[11px] lg:text-[10px] text-ui-text-muted">
                +2 Treats &amp; +25 Pet XP per habit
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <FaStopwatch className="text-ui-accent shrink-0 mt-0.5" size={12} />
            <div className="flex flex-col">
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">
                Finish Focus Sessions
              </span>
              <span className="text-[11px] lg:text-[10px] text-ui-text-muted">
                +2 Treats &amp; +25 Pet XP per session
              </span>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      <RightSideWrapper heading="Evolution Stages">
        <div className="flex flex-col gap-2.5 p-1 text-left">
          <div className="flex items-center gap-2.5 py-1.5 lg:p-2.5 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaEgg size={12} className="text-ui-accent" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-ui-text-heading">Baby Form</span>
              <span className="text-[10px] lg:text-[9px] font-semibold text-ui-text-muted">
                Lvl 1 &ndash; {STAGE_1_MAX_LEVEL}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 py-1.5 lg:p-2.5 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaShieldHalved size={12} className="text-ui-text-muted" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-ui-text-heading">Companion Form</span>
              <span className="text-[10px] lg:text-[9px] font-semibold text-ui-text-muted">
                Lvl {STAGE_1_MAX_LEVEL + 1} &ndash; {STAGE_2_MAX_LEVEL}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 py-1.5 lg:p-2.5 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface">
            <div className="w-7 h-7 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0">
              <FaCrown size={12} className="text-ui-accent" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-ui-text-heading">Awakened Form</span>
              <span className="text-[10px] lg:text-[9px] font-semibold text-ui-accent font-mono">
                Lvl {STAGE_2_MAX_LEVEL + 1}+
              </span>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      <RightSideWrapper heading="Stats">
        <div className="flex flex-col gap-2 p-1 text-left text-xs">
          <div className="flex items-center justify-between py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <div className="flex items-center gap-2">
              <FaHeart size={12} className="text-ui-text-muted" />
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">Bond</span>
            </div>
            <span className="text-[11px] lg:text-[10px] text-ui-text-muted">Petting, visits</span>
          </div>

          <div className="flex items-center justify-between py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <div className="flex items-center gap-2">
              <FaDrumstickBite size={12} className="text-ui-text-muted" />
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">Vitality</span>
            </div>
            <span className="text-[11px] lg:text-[10px] text-ui-text-muted">Feeding</span>
          </div>

          <div className="flex items-center justify-between py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <div className="flex items-center gap-2">
              <FaBrain size={12} className="text-ui-text-muted" />
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">Wisdom</span>
            </div>
            <span className="text-[11px] lg:text-[10px] text-ui-text-muted">Completed Tasks</span>
          </div>

          <div className="flex items-center justify-between py-1.5 lg:p-2 lg:rounded-lg lg:bg-ui-surface lg:border lg:border-ui-border">
            <div className="flex items-center gap-2">
              <IoSparkles size={12} className="text-ui-accent" />
              <span className="font-semibold text-ui-text text-xs lg:text-[11px]">Spirit</span>
            </div>
            <span className="text-[11px] lg:text-[10px] text-ui-text-muted">Habits &amp; Focus Sessions</span>
          </div>
        </div>
      </RightSideWrapper>
    </>
  );
};

export default PetsRightSection;

import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { FaFire, FaPaw, FaBrain, FaCheck } from "react-icons/fa";

export const FocusProtocolWidget: React.FC = () => {
  return (
    <RightSideWrapper heading="Deep Work Protocol">
      <div className="flex flex-col gap-2.5 w-full text-xs">
        {/* Item 1 */}
        <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex items-start gap-2.5 shadow-2xs">
          <div className="w-6 h-6 rounded-lg bg-ui-accent/10 text-ui-accent border border-ui-accent/20 flex items-center justify-center shrink-0 mt-0.5">
            <FaFire size={11} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-ui-text">The 25/5 Sprint Rhythm</span>
            <span className="text-[11px] text-ui-text-muted leading-relaxed">
              25 minutes of mono-tasking deep work followed by 5 minutes of mindful rest. Every 4 sprints unlock a 15m long break.
            </span>
          </div>
        </div>

        {/* Item 2 */}
        <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex items-start gap-2.5 shadow-2xs">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <FaCheck size={10} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-ui-text">Automated Habit Logging</span>
            <span className="text-[11px] text-ui-text-muted leading-relaxed">
              When a focus timer completes, progress automatically posts to your active routine and syncs with your streaks.
            </span>
          </div>
        </div>

        {/* Item 3 */}
        <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex items-start gap-2.5 shadow-2xs">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <FaPaw size={11} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-ui-text">Companion Pet Boost</span>
            <span className="text-[11px] text-ui-text-muted leading-relaxed">
              Each completed sprint grants +25 Pet XP and 2 lucky treats to level up your pixel sanctuary companion.
            </span>
          </div>
        </div>

        {/* Item 4 */}
        <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex items-start gap-2.5 shadow-2xs">
          <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <FaBrain size={11} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-ui-text">Zero Context-Switching</span>
            <span className="text-[11px] text-ui-text-muted leading-relaxed">
              Silence phone alerts and focus on a single coding or study objective until the harmonic bell chimes.
            </span>
          </div>
        </div>
      </div>
    </RightSideWrapper>
  );
};

export default FocusProtocolWidget;

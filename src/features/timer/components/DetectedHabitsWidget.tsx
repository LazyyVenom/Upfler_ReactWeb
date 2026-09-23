import React, { useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useTimerStore } from "../store/timerStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import { FaCheck, FaBolt } from "react-icons/fa";

export const DetectedHabitsWidget: React.FC = () => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const selectedHabitId = useTimerStore((s) => s.selectedHabitId);
  const selectHabit = useTimerStore((s) => s.selectHabit);

  const { detected } = useMemo(() => {
    return sortHabitsByTimeDetection(userHabits);
  }, [userHabits]);

  return (
    <RightSideWrapper
      heading="Focus Routines"
      count={detected.length > 0 ? `${detected.length}` : undefined}
    >
      <div className="flex flex-col gap-2 w-full">
        {detected.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-ui-border text-center flex flex-col items-center gap-1.5 text-xs text-ui-text-muted">
            <FaBolt size={14} className="text-ui-accent" />
            <span>No time-based habits detected.</span>
            <span className="text-[11px]">
              Add habits with minutes, hours, or focus keywords (study, coding, meditation).
            </span>
          </div>
        ) : (
          detected.map(({ habit, detectedBadge }) => {
            const isSelected = habit.template_id === selectedHabitId;
            const pct =
              habit.target_value > 0
                ? Math.min(100, Math.round((habit.value / habit.target_value) * 100))
                : 0;

            return (
              <button
                key={habit.template_id}
                type="button"
                onClick={() => selectHabit(habit.template_id)}
                className={`p-3 rounded-2xl border transition-all flex flex-col gap-2 text-left cursor-pointer group ${
                  isSelected
                    ? "border-ui-accent bg-ui-surface-raised shadow-xs ring-1 ring-ui-accent/20"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold hover:bg-ui-surface-raised/50"
                }`}
              >
                {/* Title & Status */}
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-xs transition-colors ${
                        isSelected
                          ? "bg-ui-accent text-ui-accent-contrast"
                          : "bg-ui-surface-overlay text-ui-text-muted group-hover:text-ui-text"
                      }`}
                    >
                      {isSelected ? <FaCheck size={9} /> : <FaBolt size={10} />}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-ui-text truncate" title={habit.name}>
                        {habit.name}
                      </span>
                      <span className="text-[10px] text-ui-text-muted truncate">
                        {detectedBadge} &middot; {habit.value}/{habit.target_value} {habit.unit_abbreviation || "mins"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isSelected && (
                      <span className="text-[10px] font-bold text-ui-accent px-1.5 py-0.5 rounded-md bg-ui-accent/10">
                        Active
                      </span>
                    )}
                    <StreakBadge streak={habit.streak} size="xs" suffix="d" />
                  </div>
                </div>

                {/* Slim progress bar */}
                <div className="w-full bg-ui-surface-overlay/80 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isSelected ? "bg-ui-accent" : "bg-ui-text-muted/40"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })
        )}
      </div>
    </RightSideWrapper>
  );
};

export default DetectedHabitsWidget;


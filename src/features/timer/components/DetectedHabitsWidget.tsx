import React, { useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useTimerStore } from "../store/timerStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { ProgressCapsule } from "@/shared/components/Progress";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import { FaPlay, FaCheck, FaBolt } from "react-icons/fa";

export const DetectedHabitsWidget: React.FC = () => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const selectedHabitId = useTimerStore((s) => s.selectedHabitId);
  const selectHabit = useTimerStore((s) => s.selectHabit);
  const isRunning = useTimerStore((s) => s.isRunning);
  const start = useTimerStore((s) => s.start);

  const { detected } = useMemo(() => {
    return sortHabitsByTimeDetection(userHabits);
  }, [userHabits]);

  const handleSelectAndFocus = (templateId: string) => {
    selectHabit(templateId);
    if (!isRunning) {
      start();
    }
  };

  return (
    <RightSideWrapper
      heading="Detected Focus Routines"
      count={detected.length > 0 ? `${detected.length}` : undefined}
    >
      <div className="flex flex-col gap-2 w-full">
        {detected.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-ui-border text-center flex flex-col items-center gap-1.5 text-xs text-ui-text-muted">
            <FaBolt size={14} className="text-ui-accent" />
            <span>No time-based habits detected yet.</span>
            <span className="text-[11px]">
              Add habits with minutes, hours, or focus keywords (study, coding, reading) to see them here!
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
              <div
                key={habit.template_id}
                className={`p-3 rounded-xl border transition-all flex flex-col gap-2 ${
                  isSelected
                    ? "border-ui-accent ring-1 ring-ui-accent/30 bg-ui-surface-raised shadow-xs"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold"
                }`}
              >
                {/* Header: Name + Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-ui-text truncate" title={habit.name}>
                      {habit.name}
                    </span>
                    <span className="text-[10px] font-semibold text-ui-accent">
                      {detectedBadge}
                    </span>
                  </div>

                  <StreakBadge streak={habit.streak} size="xs" suffix="d" />
                </div>

                {/* Progress bar + Counts */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px] tabular-nums text-ui-text-muted">
                    <span>
                      {habit.value}/{habit.target_value} {habit.unit_abbreviation || ""}
                    </span>
                    <span className="font-semibold text-ui-text">{pct}%</span>
                  </div>
                  <ProgressCapsule value={habit.value} max={habit.target_value} size="xs" />
                </div>

                {/* Action button */}
                <button
                  type="button"
                  onClick={() => handleSelectAndFocus(habit.template_id)}
                  className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-ui-accent text-ui-accent-contrast shadow-xs"
                      : "bg-ui-surface-overlay/80 hover:bg-ui-hover text-ui-text border border-ui-border"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <FaCheck size={9} />
                      <span>Currently Active Routine</span>
                    </>
                  ) : (
                    <>
                      <FaPlay size={8} />
                      <span>Start Focus Sprint</span>
                    </>
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
    </RightSideWrapper>
  );
};

export default DetectedHabitsWidget;

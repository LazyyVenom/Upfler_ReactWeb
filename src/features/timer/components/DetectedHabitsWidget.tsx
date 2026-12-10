import React, { useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useTimerStore } from "../store/timerStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components/Card";
import { ProgressCapsule } from "@/shared/components/Progress";
import { FaCheck, FaClock } from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";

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
      <div className="flex flex-col gap-1.5 w-full">
        {detected.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-ui-border text-center flex flex-col items-center gap-1.5 text-xs text-ui-text-muted">
            <FaClock size={13} className="text-ui-accent" />
            <span>No time-based habits detected.</span>
            <span className="text-[11px]">
              Add habits measured in minutes, hours, or seconds.
            </span>
          </div>
        ) : (
          detected.map(({ habit }) => {
            const isSelected = habit.template_id === selectedHabitId;
            const isCompleted =
              habit.target_value > 0 && habit.value >= habit.target_value;
            const Icon = getHabitIconComponent(habit.name);

            return (
              <CardItem
                key={habit.template_id}
                as="button"
                onClick={() => selectHabit(isSelected ? null : habit.template_id)}
                variant={isSelected ? "highlighted" : isCompleted ? "completed" : "default"}
                size="sm"
                className={`flex flex-col gap-1.5 text-left cursor-pointer transition-all ${
                  isSelected ? "ring-1 ring-ui-accent border-ui-accent bg-ui-accent/[0.04]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0 w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "text-ui-accent"
                          : "text-ui-text-muted group-hover:text-ui-text"
                      }`}
                    >
                      <Icon size={12} />
                    </div>
                    <span
                      className={`text-xs font-semibold truncate transition-colors ${
                        isSelected
                          ? "text-ui-accent font-bold"
                          : "text-ui-text group-hover:text-ui-accent"
                      }`}
                      title={habit.name}
                    >
                      {habit.name}
                    </span>
                  </div>

                  {isSelected && (
                    <span className="text-[10px] font-bold text-ui-accent shrink-0 px-1.5 py-0.5 rounded-md bg-ui-accent/10 border border-ui-accent/20">
                      Active
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 w-full">
                  <div className="flex-1">
                    <ProgressCapsule
                      value={habit.value}
                      max={habit.target_value}
                      size="xs"
                    />
                  </div>

                  <div className="flex items-center gap-1 shrink-0 text-[11px] font-medium tabular-nums leading-none text-ui-text-muted">
                    <span className="font-semibold text-ui-text text-xs">
                      {formatAmount(habit.value)}
                    </span>
                    <span>
                      /{formatAmount(habit.target_value)} {unitLabel(habit.target_value, habit.unit_abbreviation ?? habit.unit_name)}
                    </span>
                    {isCompleted && (
                      <FaCheck size={8} className="text-ui-accent ml-0.5" />
                    )}
                  </div>
                </div>
              </CardItem>
            );
          })
        )}
      </div>
    </RightSideWrapper>
  );
};

export default DetectedHabitsWidget;



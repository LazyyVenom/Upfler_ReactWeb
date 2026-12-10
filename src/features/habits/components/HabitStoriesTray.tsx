import React from "react";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { StoryProgressRing } from "./StoryProgressRing";
import { getHabitIconComponent } from "../utils/habitIconHelper";
import { FaCheck } from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";

interface HabitStoriesTrayProps {
  habits: UserHabitProgress[];
  onLogHabit?: (habit: UserHabitProgress) => void;
}

export const HabitStoriesTray: React.FC<HabitStoriesTrayProps> = ({
  habits,
  onLogHabit,
}) => {
  if (!habits || habits.length === 0) return null;

  return (
    <div className="w-full flex flex-col gap-2 py-1">
      <div className="flex items-start gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 -mx-4 px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 pb-2 pt-1 lg:items-center lg:snap-none lg:mx-0 lg:px-1 lg:gap-4 scroll-smooth">
        {habits.map((habit) => {
          const percent =
            habit.target_value > 0
              ? Math.min(Math.round((habit.value / habit.target_value) * 100), 100)
              : 0;
          const isComplete = percent >= 100;
          const Icon = getHabitIconComponent(habit.name);

          return (
            <button
              key={habit.template_id}
              type="button"
              onClick={() => onLogHabit?.(habit)}
              title={`${habit.name} - ${formatAmount(habit.value)}/${formatAmount(habit.target_value)} ${unitLabel(habit.target_value, habit.unit_abbreviation)} (${percent}%). Click to log.`}
              className="flex flex-col items-center gap-1.5 shrink-0 snap-start w-16 lg:w-auto group cursor-pointer focus:outline-hidden"
            >
              <StoryProgressRing
                percent={percent}
                size="lg"
                isComplete={isComplete}
                icon={
                  <Icon
                    size={20}
                    className={`transition-colors ${
                      isComplete || percent > 0
                        ? "text-ui-accent"
                        : "text-ui-text-muted group-hover:text-ui-accent"
                    }`}
                  />
                }
              />

              <span className="text-[10px] text-ui-text-muted tabular-nums truncate max-w-16 text-center font-medium">
                {isComplete ? (
                  <FaCheck size={9} className="inline text-ui-accent" />
                ) : (
                  `${formatAmount(habit.value)}/${formatAmount(habit.target_value)} ${unitLabel(habit.target_value, habit.unit_abbreviation)}`
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default HabitStoriesTray;

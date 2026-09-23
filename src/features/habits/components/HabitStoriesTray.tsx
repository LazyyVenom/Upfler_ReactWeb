import React from "react";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { StoryProgressRing } from "./StoryProgressRing";
import { getHabitIconComponent } from "../utils/habitIconHelper";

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
      {/* Scrollable Story Bubbles Tray */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2 pt-1 px-1 no-scrollbar scroll-smooth">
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
              title={`${habit.name} - ${habit.value}/${habit.target_value} ${habit.unit_abbreviation} (${percent}%). Click to log.`}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer focus:outline-hidden"
            >
              {/* Story Ring Circle */}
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

              {/* Progress info */}
              <span className="text-[10px] text-ui-text-muted tabular-nums truncate max-w-[64px] text-center font-medium">
                {isComplete ? (
                  <span className="text-ui-accent font-semibold">Done ✓</span>
                ) : (
                  `${habit.value}/${habit.target_value} ${habit.unit_abbreviation}`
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

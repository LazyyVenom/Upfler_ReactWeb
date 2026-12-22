import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import { countLabel, pluralize } from "@/shared/utils/plural";

interface MultiHabitKpiBarProps {
  data: MultiHabitAnalyticsData;
}

export const MultiHabitKpiBar: React.FC<MultiHabitKpiBarProps> = ({ data }) => {
  const {
    overallTodayRate,
    todayCompletedCount,
    totalHabitsCount,
    pendingCount,
  } = data;

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (overallTodayRate / 100) * circumference;

  return (
    <div className="grid grid-cols-2 w-full rounded-2xl bg-ui-surface-raised divide-x divide-ui-border/60 lg:rounded-none lg:bg-transparent lg:divide-x-0 lg:gap-3">
      <div className="flex items-center gap-2.5 p-3 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface lg:hover:border-ui-border-bold transition-all">
        <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
          <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r={radius}
              className="stroke-ui-surface-overlay"
              strokeWidth="3"
              fill="none"
            />
            <circle
              cx="18"
              cy="18"
              r={radius}
              className="stroke-ui-accent transition-all duration-700 ease-out"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>

        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[11px] font-medium text-ui-text-muted truncate">
            Today's Routine
          </span>
          <span className="text-sm leading-tight font-bold text-ui-text tabular-nums lg:leading-normal lg:truncate">
            {todayCompletedCount}/{totalHabitsCount} {pluralize(totalHabitsCount, "Habit")} Completed
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 p-3 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface lg:hover:border-ui-border-bold transition-all">
        <div className="w-9 h-9 rounded-lg bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-text-secondary shrink-0">
          {pendingCount > 0 ? (
            <FaExclamationCircle size={14} className="text-ui-text-muted" />
          ) : (
            <FaCheckCircle size={14} className="text-ui-text-muted" />
          )}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[11px] font-medium text-ui-text-muted truncate">
            Pending Today
          </span>
          <span className="text-sm leading-tight font-bold text-ui-text tabular-nums lg:leading-normal lg:truncate">
            {pendingCount > 0
              ? `${countLabel(pendingCount, "Habit")} Left`
              : "All Habits Done"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MultiHabitKpiBar;

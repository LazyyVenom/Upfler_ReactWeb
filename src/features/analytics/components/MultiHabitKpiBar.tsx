import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";

interface MultiHabitKpiBarProps {
  data: MultiHabitAnalyticsData;
}

export const MultiHabitKpiBar: React.FC<MultiHabitKpiBarProps> = ({ data }) => {
  const {
    overallTodayRate,
    todayCompletedCount,
    totalHabitsCount,
  } = data;

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (overallTodayRate / 100) * circumference;

  return (
    <div className="flex items-center gap-2.5 w-full p-3 rounded-2xl bg-ui-surface-raised lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface">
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
          Today
        </span>
        <span className="text-sm leading-tight font-bold text-ui-text tabular-nums lg:leading-normal lg:truncate">
          {todayCompletedCount}/{totalHabitsCount} done
        </span>
      </div>
    </div>
  );
};

export default MultiHabitKpiBar;

import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

interface MultiHabitKpiBarProps {
  data: MultiHabitAnalyticsData;
}

export const MultiHabitKpiBar: React.FC<MultiHabitKpiBarProps> = ({ data }) => {
  const {
    overallTodayRate,
    todayCompletedCount,
    totalHabitsCount,
    atRiskHabits,
  } = data;

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (overallTodayRate / 100) * circumference;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
      {/* 1. Today's Routine */}
      <div className="flex items-center gap-2.5 p-3 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-all">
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
          <span className="text-sm font-bold text-ui-text tabular-nums truncate">
            {todayCompletedCount}/{totalHabitsCount} Habits Completed
          </span>
        </div>
      </div>

      {/* 2. Pending Today */}
      <div className="flex items-center gap-2.5 p-3 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-all">
        <div className="w-9 h-9 rounded-lg bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-text-secondary shrink-0">
          {atRiskHabits.length > 0 ? (
            <FaExclamationCircle size={14} className="text-amber-500" />
          ) : (
            <FaCheckCircle size={14} className="text-emerald-500" />
          )}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[11px] font-medium text-ui-text-muted truncate">
            Pending Today
          </span>
          <span className="text-sm font-bold text-ui-text tabular-nums truncate">
            {atRiskHabits.length > 0
              ? `${atRiskHabits.length} Habits Left`
              : "All Habits Done"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MultiHabitKpiBar;

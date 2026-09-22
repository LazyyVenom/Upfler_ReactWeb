import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaFire, FaTrophy, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import StreakBadge from "@/shared/components/Badge/StreakBadge";

interface MultiHabitKpiBarProps {
  data: MultiHabitAnalyticsData;
}

export const MultiHabitKpiBar: React.FC<MultiHabitKpiBarProps> = ({ data }) => {
  const {
    overallTodayRate,
    todayCompletedCount,
    totalHabitsCount,
    totalStreakDays,
    topPerformerHabit,
    atRiskHabits,
  } = data;

  const circumference = 2 * Math.PI * 18; // radius 18
  const strokeDashoffset =
    circumference - (overallTodayRate / 100) * circumference;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
      {/* 1. Today's Routine Synergy */}
      <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs hover:border-ui-border-bold transition-all">
        {/* Radial Ring Gauge */}
        <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
            <circle
              cx="22"
              cy="22"
              r="18"
              className="stroke-ui-surface-overlay/80"
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx="22"
              cy="22"
              r="18"
              className="stroke-ui-accent transition-all duration-700 ease-out"
              strokeWidth="4"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="absolute text-[11px] font-extrabold text-ui-text tabular-nums">
            {overallTodayRate}%
          </span>
        </div>

        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-semibold text-ui-text-muted truncate">
            Today's Routine
          </span>
          <span className="text-sm font-bold text-ui-text truncate">
            {todayCompletedCount}/{totalHabitsCount} Completed
          </span>
          <span className="text-[11px] text-ui-text-secondary truncate mt-0.5">
            {todayCompletedCount === totalHabitsCount && totalHabitsCount > 0
              ? "All daily habits done!"
              : `${totalHabitsCount - todayCompletedCount} remaining today`}
          </span>
        </div>
      </div>

      {/* 2. Total Streak Momentum */}
      <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs hover:border-ui-border-bold transition-all">
        <div className="w-10 h-10 rounded-xl bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-text-secondary shrink-0">
          <FaFire size={16} />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-medium text-ui-text-muted truncate">
            Streak Momentum
          </span>
          <span className="text-sm font-bold text-ui-text truncate">
            {totalStreakDays.toLocaleString()} Streak Days
          </span>
          <span className="text-[11px] text-ui-text-muted truncate mt-0.5">
            Across {totalHabitsCount} active routines
          </span>
        </div>
      </div>

      {/* 3. Top Routine Performer */}
      <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs hover:border-ui-border-bold transition-all">
        <div className="w-10 h-10 rounded-xl bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-text-secondary shrink-0">
          <FaTrophy size={15} />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-medium text-ui-text-muted truncate">
            Top Consistency
          </span>
          <span className="text-sm font-bold text-ui-text truncate">
            {topPerformerHabit ? topPerformerHabit.name : "Building Data..."}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            {topPerformerHabit && topPerformerHabit.streak > 0 && (
              <StreakBadge streak={topPerformerHabit.streak} size="xs" suffix="d" />
            )}
            <span className="text-[11px] text-ui-text-muted truncate">
              {topPerformerHabit ? "Leading streak" : "Keep logging daily"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Routine Protection / Focus */}
      <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs hover:border-ui-border-bold transition-all">
        <div className="w-10 h-10 rounded-xl bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-text-secondary shrink-0">
          {atRiskHabits.length > 0 ? (
            <FaExclamationCircle size={15} />
          ) : (
            <FaCheckCircle size={15} />
          )}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-medium text-ui-text-muted truncate">
            {atRiskHabits.length > 0 ? "Daily Focus" : "Routine Status"}
          </span>
          <span className="text-sm font-bold text-ui-text truncate">
            {atRiskHabits.length > 0
              ? `${atRiskHabits.length} ${atRiskHabits.length === 1 ? "Habit" : "Habits"} Left`
              : "All Habits Done"}
          </span>
          <span className="text-[11px] text-ui-text-muted truncate mt-0.5">
            {atRiskHabits.length > 0
              ? atRiskHabits[0]?.name
              : "Momentum maintained"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MultiHabitKpiBar;

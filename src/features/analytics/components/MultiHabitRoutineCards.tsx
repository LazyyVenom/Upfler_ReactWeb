import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaCheck, FaChartBar, FaArrowRight } from "react-icons/fa";

interface MultiHabitRoutineCardsProps {
  data: MultiHabitAnalyticsData;
  onSelectHabitForDeepDive: (habitId: string) => void;
}

export const MultiHabitRoutineCards: React.FC<MultiHabitRoutineCardsProps> = ({
  data,
  onSelectHabitForDeepDive,
}) => {
  const { rows } = data;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-ui-text-heading">
          All Active Routines ({rows.length})
        </h2>
        <span className="text-xs text-ui-text-muted">
          Live daily progress and 7-day sparklines
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
        {rows.map((row) => {
          const { habit, streak, days, consistencyRate } = row;
          const todayLog = days[days.length - 1];
          const todayVal = todayLog ? todayLog.value : habit.value || 0;
          const targetVal = habit.target_value || 1;
          const pct = Math.min(100, Math.round((todayVal / targetVal) * 100));
          const isDoneToday = pct >= 100;
          const unit = habit.unit_abbreviation || habit.unit_name || "";

          // Last 7 days for micro sparkline dots
          const last7Days = days.slice(-7);

          return (
            <div
              key={habit.template_id}
              className="p-3.5 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold shadow-2xs flex flex-col justify-between gap-2.5 transition-all group relative overflow-hidden"
            >
              {/* Top Row: Habit Name & Streak */}
              <div className="flex items-start justify-between gap-2">
                <h3
                  className="text-xs font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate min-w-0 flex-1"
                  title={habit.name}
                >
                  {habit.name}
                </h3>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isDoneToday && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-ui-surface-overlay text-ui-text-secondary border border-ui-border">
                      <FaCheck size={7} />
                      <span>Done</span>
                    </span>
                  )}
                  {streak > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-ui-text-muted tabular-nums">
                      <span>🔥</span>
                      <span>{streak}d</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Middle: Progress Bar & Numerical Metrics */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ui-text-muted">
                    Today's Target
                  </span>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-bold text-ui-text text-xs">
                      {todayVal.toLocaleString()}
                    </span>
                    <span className="text-ui-text-muted">
                      /{targetVal.toLocaleString()} {unit}
                    </span>
                    <span className="font-bold text-xs ml-1 text-ui-text">
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-ui-surface-overlay/80 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 ease-out bg-ui-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Bottom: 7-Day Sparkline Dots & Deep Dive Link */}
              <div className="flex items-center justify-between pt-2 border-t border-ui-border/60">
                {/* 7 Day Mini Sparkline */}
                <div className="flex items-center gap-1">
                  {last7Days.map((d, i) => (
                    <div
                      key={i}
                      title={`${d.dayLabel}: ${d.value}/${d.target} (${d.percentage}%)`}
                      className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[8px] transition-all cursor-pointer ${
                        d.isCompleted
                          ? "bg-ui-accent text-white"
                          : d.hasLog
                          ? "bg-ui-accent/20 border border-ui-accent/30"
                          : "bg-ui-surface-overlay/60"
                      }`}
                    >
                      {d.isCompleted && <FaCheck size={6} />}
                    </div>
                  ))}
                  <span className="text-[10px] text-ui-text-muted font-medium ml-1">
                    {consistencyRate}%
                  </span>
                </div>

                {/* Deep Dive Action */}
                <button
                  type="button"
                  onClick={() => onSelectHabitForDeepDive(habit.template_id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ui-text-muted hover:text-ui-accent transition-colors cursor-pointer"
                >
                  <FaChartBar size={10} />
                  <span>Deep Dive</span>
                  <FaArrowRight size={8} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MultiHabitRoutineCards;

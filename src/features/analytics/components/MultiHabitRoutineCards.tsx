import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaFire, FaCheck, FaChartBar, FaArrowRight } from "react-icons/fa";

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
          const { habit, theme, streak, days, consistencyRate } = row;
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
              className="p-4 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold shadow-2xs flex flex-col justify-between gap-3 transition-all group relative overflow-hidden"
            >
              {/* Top Row: Habit Name & Streak */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                    style={{ backgroundColor: theme.color }}
                  />
                  <h3
                    className="text-sm font-bold text-ui-text group-hover:text-ui-accent transition-colors truncate"
                    title={habit.name}
                  >
                    {habit.name}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isDoneToday && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <FaCheck size={8} />
                      <span>Done</span>
                    </span>
                  )}
                  {streak > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 tabular-nums">
                      <FaFire size={10} />
                      <span>{streak}d</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Middle: Progress Bar & Numerical Metrics */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ui-text-muted">
                    Today's Target
                  </span>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-bold text-ui-text text-xs">
                      {todayVal.toLocaleString()}
                    </span>
                    <span className="text-ui-text-muted">
                      /{targetVal.toLocaleString()} {unit}
                    </span>
                    <span
                      className="font-extrabold text-xs ml-1"
                      style={{ color: theme.color }}
                    >
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-ui-surface-overlay/80 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${theme.fillClass}`}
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
                      className={`w-3.5 h-3.5 rounded-md flex items-center justify-center text-[8px] transition-all cursor-pointer ${
                        d.isCompleted
                          ? `${theme.fillClass} text-white`
                          : d.hasLog
                          ? `${theme.bgLightClass} border ${theme.borderClass}`
                          : "bg-ui-surface-overlay/60"
                      }`}
                    >
                      {d.isCompleted && <FaCheck size={7} />}
                    </div>
                  ))}
                  <span className="text-[10px] text-ui-text-muted font-medium ml-1">
                    {consistencyRate}% consistency
                  </span>
                </div>

                {/* Deep Dive Action */}
                <button
                  type="button"
                  onClick={() => onSelectHabitForDeepDive(habit.template_id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ui-text-muted hover:text-ui-accent transition-colors cursor-pointer"
                >
                  <FaChartBar size={11} />
                  <span>Deep Dive</span>
                  <FaArrowRight size={9} />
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

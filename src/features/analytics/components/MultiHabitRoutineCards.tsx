import React from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaArrowRight } from "react-icons/fa";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { Link } from "react-router-dom";

interface MultiHabitRoutineCardsProps {
  data: MultiHabitAnalyticsData;
  onSelectHabitForDeepDive?: (habitId: string) => void;
}

export const MultiHabitRoutineCards: React.FC<MultiHabitRoutineCardsProps> = ({
  data,
}) => {
  const { rows } = data;

  if (rows.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-ui-text-heading">
            Active Habits
          </h2>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-ui-surface-overlay/70 text-ui-text-muted border border-ui-border tabular-nums">
            {rows.length}
          </span>
        </div>
      </div>

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {rows.map((row) => {
          const { habit, theme, streak, days } = row;
          const todayLog = days[days.length - 1];
          const todayVal = todayLog ? todayLog.value : habit.value || 0;
          const targetVal = habit.target_value || 1;
          const pct = Math.min(100, Math.round((todayVal / targetVal) * 100));
          const unit = habit.unit_abbreviation || habit.unit_name || "";
          const HabitIcon = getHabitIconComponent(habit.name);

          // Last 7 days for micro activity sparkline
          const last7Days = days.slice(-7);

          return (
            <Link
              key={habit.template_id}
              to={`/h/${habit.template_id}`}
              className="group relative rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all shadow-2xs hover:shadow-xs"
            >
              {/* Row 1: Habit Icon + Name & Streak Badge */}
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: `${theme.color}18`,
                      color: theme.color,
                    }}
                  >
                    <HabitIcon size={14} />
                  </div>

                  <h3
                    className="text-xs sm:text-sm font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate"
                    title={habit.name}
                  >
                    {habit.name}
                  </h3>
                </div>

                {streak > 0 && (
                  <div className="shrink-0">
                    <StreakBadge streak={streak} size="xs" />
                  </div>
                )}
              </div>

              {/* Row 2: Capsule Progress Bar + Clean Numerical Metric */}
              <div className="flex items-center gap-2.5">
                <div className="flex-1 bg-ui-surface-overlay/80 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: theme.color,
                    }}
                  />
                </div>

                <div className="flex items-center gap-1 tabular-nums text-xs shrink-0 leading-none">
                  <span className="font-bold text-ui-text">
                    {todayVal.toLocaleString()}
                  </span>
                  <span className="text-ui-text-muted text-[11px]">
                    /{targetVal.toLocaleString()} {unit}
                  </span>
                </div>
              </div>

              {/* Row 3: 7-Day Micro Strip & Subtle Link Indicator */}
              <div className="flex items-center justify-between pt-2 border-t border-ui-border/60">
                {/* 7-Day Activity Equalizer */}
                <div className="flex items-center gap-1">
                  {last7Days.map((d, i) => (
                    <div
                      key={i}
                      title={`${d.dayLabel}: ${d.value}/${d.target} ${unit} (${d.percentage}%)`}
                      className="w-1.5 h-3 rounded-full transition-all"
                      style={{
                        backgroundColor: d.isCompleted
                          ? `${theme.color}cc`
                          : d.hasLog
                          ? `${theme.color}40`
                          : "var(--ui-surface-overlay)",
                      }}
                    />
                  ))}
                </div>

                {/* Subtle Navigation Arrow */}
                <FaArrowRight
                  size={9}
                  className="text-ui-text-muted/60 group-hover:text-ui-accent group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default MultiHabitRoutineCards;

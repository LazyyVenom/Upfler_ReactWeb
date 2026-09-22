import React, { useState } from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaFire, FaCheck, FaInfoCircle } from "react-icons/fa";
import StreakBadge from "@/shared/components/Badge/StreakBadge";

interface MultiHabitConsistencyMatrixProps {
  data: MultiHabitAnalyticsData;
}

interface HoveredCellInfo {
  date: string;
  habitName: string;
  value: number;
  target: number;
  unit: string;
  percentage: number;
  isCompleted: boolean;
  x: number;
  y: number;
}

export const MultiHabitConsistencyMatrix: React.FC<MultiHabitConsistencyMatrixProps> = ({
  data,
}) => {
  const { rows, dailySynergy } = data;
  const [hoveredCell, setHoveredCell] = useState<HoveredCellInfo | null>(null);

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-base font-bold text-ui-text-heading">
            Consistency Matrix
          </h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-ui-surface-overlay text-ui-text-muted font-medium border border-ui-border">
            {rows.length} Routines
          </span>
        </div>

        <span className="text-xs px-2.5 py-1 rounded-lg bg-ui-surface-overlay border border-ui-border text-ui-text-muted font-medium">
          10 Days
        </span>
      </div>

      {/* Matrix Table Container */}
      <div className="w-full overflow-x-auto pb-2 scrollbar-none">
        <div className="min-w-[540px] flex flex-col gap-1.5">
          {/* Header Row: Days of the Window */}
          <div className="flex items-center gap-2 pb-1 border-b border-ui-border/70">
            {/* Left Header Spacer */}
            <div className="w-48 sm:w-56 shrink-0 text-xs font-semibold text-ui-text-muted px-2">
              Habit & Streak
            </div>

            {/* Date Columns */}
            <div className="flex-1 grid grid-cols-10 gap-1.5">
              {dailySynergy.map((col, idx) => {
                const isToday = idx === dailySynergy.length - 1;
                return (
                  <div
                    key={col.date}
                    className={`aspect-square w-full rounded-md flex flex-col items-center justify-center text-[10px] tabular-nums font-medium ${
                      isToday
                        ? "bg-ui-accent/15 text-ui-accent font-bold border border-ui-accent/30"
                        : "text-ui-text-muted"
                    }`}
                  >
                    <span className="text-[9px] uppercase leading-none opacity-80">
                      {col.dayOfWeek}
                    </span>
                    <span className="leading-tight mt-0.5 font-bold">
                      {col.dayLabel.split(" ")[1]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right Summary Column Header */}
            <div className="w-14 shrink-0 text-center text-[10px] font-bold text-ui-text-muted uppercase tracking-wider">
              Rate
            </div>
          </div>

          {/* Habit Rows */}
          {rows.map((row) => {
            return (
              <div
                key={row.habit.template_id}
                className="flex items-center gap-2 py-1 px-1 rounded-xl hover:bg-ui-hover/60 transition-colors group"
              >
                {/* Left: Habit Info */}
                <div className="w-48 sm:w-56 shrink-0 flex items-center justify-between gap-2 pr-2 min-w-0">
                  <span
                    className="text-xs font-semibold text-ui-text truncate group-hover:text-ui-accent transition-colors"
                    title={row.habit.name}
                  >
                    {row.habit.name}
                  </span>

                  <StreakBadge streak={row.streak} size="xs" suffix="d" />
                </div>

                {/* Day Cells (Squarish check marks) */}
                <div className="flex-1 grid grid-cols-10 gap-1.5">
                  {row.days.map((day) => {
                    const isFull = day.isCompleted;
                    const isPartial = day.hasLog && !day.isCompleted;

                    return (
                      <div
                        key={day.date}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredCell({
                            date: day.date,
                            habitName: row.habit.name,
                            value: day.value,
                            target: day.target,
                            unit: row.habit.unit_abbreviation || row.habit.unit_name || "",
                            percentage: day.percentage,
                            isCompleted: day.isCompleted,
                            x: rect.left + rect.width / 2,
                            y: rect.top - 8,
                          });
                        }}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`aspect-square w-full rounded-md transition-all duration-200 flex items-center justify-center cursor-pointer shadow-2xs relative ${
                          isFull
                            ? "bg-ui-accent text-ui-accent-contrast hover:scale-105"
                            : isPartial
                            ? "bg-ui-accent/15 border border-ui-accent/30 text-ui-accent hover:scale-105"
                            : "bg-ui-surface-overlay/50 hover:bg-ui-surface-overlay border border-transparent"
                        }`}
                      >
                        {isFull && (
                          <FaCheck
                            size={10}
                            className="text-ui-accent-contrast"
                          />
                        )}
                        {isPartial && (
                          <span className="text-[9px] font-bold tabular-nums text-ui-accent">
                            {day.percentage}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right: Consistency Rate */}
                <div className="w-14 shrink-0 text-center text-xs font-semibold text-ui-text-secondary tabular-nums">
                  <span>{row.consistencyRate}%</span>
                </div>
              </div>
            );
          })}

          {/* Daily Routine Synergy Bottom Row */}
          <div className="flex items-center gap-2 pt-2 mt-1 border-t border-ui-border">
            <div className="w-48 sm:w-56 shrink-0 flex items-center gap-2 px-2 text-xs font-semibold text-ui-text">
              <FaFire size={12} className="text-ui-text-muted" />
              <span>Routine Synergy</span>
            </div>

            <div className="flex-1 grid grid-cols-10 gap-1.5">
              {dailySynergy.map((col) => {
                return (
                  <div
                    key={`synergy-${col.date}`}
                    title={`${col.completedCount} of ${col.totalHabits} completed (${col.percentage}%) on ${col.date}`}
                    className={`aspect-square w-full rounded-md flex flex-col items-center justify-center transition-all cursor-pointer font-bold text-[10px] tabular-nums ${
                      col.isPerfectDay
                        ? "bg-ui-accent text-ui-accent-contrast shadow-xs font-bold hover:scale-105"
                        : col.percentage >= 50
                        ? "bg-ui-accent/15 text-ui-accent border border-ui-accent/30 hover:bg-ui-accent/25"
                        : col.completedCount > 0
                        ? "bg-ui-surface-overlay/80 text-ui-text-secondary border border-ui-border"
                        : "bg-ui-surface-overlay/30 text-ui-text-muted/60"
                    }`}
                  >
                    {col.isPerfectDay ? (
                      <FaFire size={11} className="text-ui-accent-contrast" />
                    ) : (
                      <span>
                        {col.completedCount}/{col.totalHabits}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="w-14 shrink-0 text-center text-xs font-medium text-ui-text-muted tabular-nums">
              Synergy
            </div>
          </div>
        </div>
      </div>

      {/* Legend & Explanations */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-ui-border/60 text-xs text-ui-text-muted">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-semibold text-ui-text">Legend:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-ui-surface-overlay/60 border border-ui-border" />
            <span>Empty</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-ui-accent/15 border border-ui-accent/30" />
            <span>Partial Progress</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-ui-accent flex items-center justify-center text-ui-accent-contrast text-[8px]">
              <FaCheck size={7} className="text-ui-accent-contrast" />
            </div>
            <span>Goal Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-ui-accent flex items-center justify-center text-ui-accent-contrast">
              <FaFire size={8} className="text-ui-accent-contrast" />
            </div>
            <span>100% Routine Day</span>
          </div>
        </div>

        <span className="text-[11px] text-ui-text-muted flex items-center gap-1">
          <FaInfoCircle size={10} />
          <span>Hover any cell for exact logged numbers</span>
        </span>
      </div>

      {/* Floating Tooltip */}
      {hoveredCell && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-xs flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-75"
          style={{ left: hoveredCell.x, top: hoveredCell.y }}
        >
          <div className="font-bold text-ui-text-heading">
            {hoveredCell.habitName}
          </div>
          <div className="text-[11px] text-ui-text-muted">
            {hoveredCell.date}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`font-bold ${
                hoveredCell.isCompleted ? "text-ui-text" : "text-ui-accent"
              }`}
            >
              {hoveredCell.value} / {hoveredCell.target} {hoveredCell.unit}
            </span>
            <span className="text-[10px] px-1 rounded bg-ui-surface-overlay font-bold">
              {hoveredCell.percentage}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiHabitConsistencyMatrix;

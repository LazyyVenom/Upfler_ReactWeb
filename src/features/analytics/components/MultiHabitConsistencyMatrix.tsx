import React, { useState } from "react";
import {
  useMultiHabitAnalyticsStore,
  type MultiHabitAnalyticsData,
  type MatrixWindow,
} from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaFire, FaCheck, FaInfoCircle } from "react-icons/fa";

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
  const activeWindow = useMultiHabitAnalyticsStore((s) => s.activeWindow);
  const setActiveWindow = useMultiHabitAnalyticsStore((s) => s.setActiveWindow);

  const { rows, dailySynergy } = data;
  const [hoveredCell, setHoveredCell] = useState<HoveredCellInfo | null>(null);

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ui-text-heading">
              Consistency Matrix
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ui-accent/15 text-ui-accent font-bold border border-ui-accent/30">
              {rows.length} Routines
            </span>
          </div>
          <p className="text-xs text-ui-text-muted mt-0.5">
            Synchronized daily completions across all habits. Track multi-habit synergy.
          </p>
        </div>

        {/* Window Selector */}
        <div className="flex items-center gap-1 bg-ui-surface-overlay/80 p-0.5 rounded-xl border border-ui-border">
          {(
            [
              { key: "14", label: "14 Days" },
              { key: "30", label: "30 Days" },
            ] as const
          ).map((w) => (
            <button
              key={w.key}
              type="button"
              onClick={() => setActiveWindow(w.key as MatrixWindow)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                activeWindow === w.key
                  ? "bg-ui-surface text-ui-text shadow-2xs font-bold"
                  : "text-ui-text-muted hover:text-ui-text"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* Matrix Table Container */}
      <div className="w-full overflow-x-auto pb-2 scrollbar-none">
        <div className="min-w-[640px] flex flex-col gap-1.5">
          {/* Header Row: Days of the Window */}
          <div className="flex items-center gap-1.5 pb-1 border-b border-ui-border/70">
            {/* Left Header Spacer */}
            <div className="w-48 sm:w-56 shrink-0 text-xs font-semibold text-ui-text-muted px-2">
              Habit & Streak
            </div>

            {/* Date Columns */}
            <div className="flex-1 flex items-center justify-between gap-1">
              {dailySynergy.map((col, idx) => {
                const isToday = idx === dailySynergy.length - 1;
                return (
                  <div
                    key={col.date}
                    className={`flex-1 flex flex-col items-center justify-center min-w-[24px] py-1 rounded-md text-[10px] tabular-nums font-medium ${
                      isToday
                        ? "bg-ui-accent/15 text-ui-accent font-bold border border-ui-accent/30"
                        : "text-ui-text-muted"
                    }`}
                  >
                    <span className="text-[9px] uppercase leading-none opacity-80">
                      {col.dayOfWeek}
                    </span>
                    <span className="leading-tight mt-0.5">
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
                className="flex items-center gap-1.5 py-1 px-1 rounded-xl hover:bg-ui-hover/60 transition-colors group"
              >
                {/* Left: Habit Info */}
                <div className="w-48 sm:w-56 shrink-0 flex items-center justify-between gap-2 pr-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="w-2 h-2 rounded-full shrink-0 shadow-xs"
                      style={{ backgroundColor: row.theme.color }}
                    />
                    <span
                      className="text-xs font-semibold text-ui-text truncate group-hover:text-ui-accent transition-colors"
                      title={row.habit.name}
                    >
                      {row.habit.name}
                    </span>
                  </div>

                  {row.streak > 0 && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 tabular-nums">
                      <FaFire size={8} />
                      <span>{row.streak}d</span>
                    </span>
                  )}
                </div>

                {/* Day Cells */}
                <div className="flex-1 flex items-center justify-between gap-1">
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
                        className={`flex-1 h-7 sm:h-8 min-w-[24px] rounded-lg transition-all duration-200 flex items-center justify-center cursor-pointer shadow-2xs relative ${
                          isFull
                            ? `${row.theme.fillClass} text-white hover:scale-110 hover:shadow-md`
                            : isPartial
                            ? `${row.theme.bgLightClass} border ${row.theme.borderClass} hover:scale-105`
                            : "bg-ui-surface-overlay/50 hover:bg-ui-surface-overlay border border-transparent"
                        }`}
                      >
                        {isFull && (
                          <FaCheck
                            size={9}
                            className="text-white/95 drop-shadow-xs"
                          />
                        )}
                        {isPartial && (
                          <span
                            className="text-[9px] font-extrabold tabular-nums opacity-90"
                            style={{ color: row.theme.color }}
                          >
                            {day.percentage}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right: Consistency Rate */}
                <div className="w-14 shrink-0 text-center text-xs font-bold text-ui-text tabular-nums">
                  <span
                    className={
                      row.consistencyRate >= 75
                        ? "text-emerald-500"
                        : row.consistencyRate >= 50
                        ? "text-ui-accent"
                        : "text-ui-text-muted"
                    }
                  >
                    {row.consistencyRate}%
                  </span>
                </div>
              </div>
            );
          })}

          {/* Daily Routine Synergy Bottom Row */}
          <div className="flex items-center gap-1.5 pt-2 mt-1 border-t border-ui-border">
            <div className="w-48 sm:w-56 shrink-0 flex items-center gap-2 px-2 text-xs font-bold text-ui-text-heading">
              <FaFire size={12} className="text-amber-500" />
              <span>Routine Synergy (All)</span>
            </div>

            <div className="flex-1 flex items-center justify-between gap-1">
              {dailySynergy.map((col) => {
                return (
                  <div
                    key={`synergy-${col.date}`}
                    title={`${col.completedCount} of ${col.totalHabits} completed (${col.percentage}%) on ${col.date}`}
                    className={`flex-1 h-8 sm:h-9 min-w-[24px] rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer font-bold text-[10px] tabular-nums ${
                      col.isPerfectDay
                        ? "bg-amber-500 text-white shadow-xs ring-2 ring-amber-400/40 hover:scale-110"
                        : col.percentage >= 50
                        ? "bg-ui-accent/15 text-ui-accent border border-ui-accent/30 hover:bg-ui-accent/25"
                        : col.completedCount > 0
                        ? "bg-ui-surface-overlay/80 text-ui-text-secondary border border-ui-border"
                        : "bg-ui-surface-overlay/30 text-ui-text-muted opacity-60"
                    }`}
                  >
                    {col.isPerfectDay ? (
                      <FaFire size={11} className="text-white animate-bounce" />
                    ) : (
                      <span>
                        {col.completedCount}/{col.totalHabits}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="w-14 shrink-0 text-center text-xs font-black text-amber-500 tabular-nums">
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
            <div className="w-3.5 h-3.5 rounded bg-emerald-500/20 border border-emerald-500/40" />
            <span>Partial Progress</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-emerald-500 flex items-center justify-center text-white text-[8px]">
              <FaCheck size={7} />
            </div>
            <span>Goal Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded bg-amber-500 flex items-center justify-center text-white">
              <FaFire size={8} />
            </div>
            <span>100% Perfect Routine Day</span>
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
              className={`font-extrabold ${
                hoveredCell.isCompleted ? "text-emerald-500" : "text-ui-accent"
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

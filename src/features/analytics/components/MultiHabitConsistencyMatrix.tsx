import React, { useState } from "react";
import type { MultiHabitAnalyticsData } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { FaFire, FaCheck } from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";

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

const MOBILE_DAYS = 7;

const mobileHidden = (idx: number, total: number) =>
  idx < total - MOBILE_DAYS ? "max-lg:hidden" : "";

export const MultiHabitConsistencyMatrix: React.FC<MultiHabitConsistencyMatrixProps> = ({
  data,
}) => {
  const { rows, dailySynergy } = data;
  const [hoveredCell, setHoveredCell] = useState<HoveredCellInfo | null>(null);

  return (
    <div className="flex flex-col gap-3 lg:gap-4 lg:p-5 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface-raised lg:shadow-2xs">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm sm:text-base font-bold text-ui-text">
          Consistency Matrix
        </h2>
      </div>

      <div className="w-full lg:overflow-x-auto lg:pb-2">
        <div className="lg:min-w-[540px] flex flex-col gap-1.5">
          <div className="flex items-center gap-2 pb-1.5 border-b border-ui-border/70 lg:px-1.5">
            <div className="w-28 lg:w-56 shrink-0 text-xs font-semibold text-ui-text-muted pr-2 min-w-0">
              Habit
            </div>

            <div className="flex-1 grid grid-cols-7 gap-1.5 lg:grid-cols-10 lg:gap-2">
              {dailySynergy.map((col, idx) => {
                const isToday = idx === dailySynergy.length - 1;
                return (
                  <div
                    key={col.date}
                    className={`${mobileHidden(idx, dailySynergy.length)} aspect-square w-full max-w-[27px] mx-auto rounded-md flex flex-col items-center justify-center text-[9px] tabular-nums font-medium ${
                      isToday
                        ? "bg-ui-accent/15 text-ui-accent font-bold border border-ui-accent/30"
                        : "text-ui-text-muted border border-transparent"
                    }`}
                  >
                    <span className="text-[8px] uppercase leading-none opacity-80">
                      {col.dayOfWeek}
                    </span>
                    <span className="leading-tight mt-0.5 font-bold">
                      {col.dayLabel.split(" ")[1]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {rows.map((row) => {
            return (
              <div
                key={row.habit.template_id}
                className="flex items-center gap-2 py-1 lg:px-1.5 rounded-xl lg:hover:bg-ui-hover/60 transition-colors group"
              >
                <div className="w-28 lg:w-56 shrink-0 flex items-center pr-2 min-w-0">
                  <span
                    className="text-xs leading-tight font-semibold text-ui-text line-clamp-1 group-hover:text-ui-accent transition-colors"
                    title={row.habit.name}
                  >
                    {row.habit.name}
                  </span>
                </div>

                <div className="flex-1 grid grid-cols-7 gap-1.5 lg:grid-cols-10 lg:gap-2">
                  {row.days.map((day, idx) => {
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
                        className={`${mobileHidden(idx, row.days.length)} aspect-square w-full max-w-[27px] mx-auto rounded-md transition-all duration-200 flex items-center justify-center shadow-2xs relative ${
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
                          <span className="text-[8.5px] font-bold tabular-nums text-ui-accent">
                            {day.percentage}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="flex items-center gap-2 pt-2 mt-1 border-t border-ui-border lg:px-1.5">
            <div className="w-28 lg:w-56 shrink-0 flex items-center gap-2 pr-2 min-w-0 text-xs font-semibold text-ui-text">
              <FaFire size={12} className="text-ui-text-muted shrink-0" />
              <span className="leading-tight line-clamp-2 lg:line-clamp-1">Routine Synergy</span>
            </div>

            <div className="flex-1 grid grid-cols-7 gap-1.5 lg:grid-cols-10 lg:gap-2">
              {dailySynergy.map((col, idx) => {
                return (
                  <div
                    key={`synergy-${col.date}`}
                    title={`${col.completedCount} of ${col.totalHabits} completed (${col.percentage}%) on ${col.date}`}
                    className={`${mobileHidden(idx, dailySynergy.length)} aspect-square w-full max-w-[27px] mx-auto rounded-md flex flex-col items-center justify-center transition-all font-bold text-[9px] tabular-nums ${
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
                      <FaFire size={9} className="text-ui-accent-contrast" />
                    ) : (
                      <span>
                        {col.completedCount}/{col.totalHabits}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-x-4 gap-y-2 pt-2 border-t border-ui-border/60 text-[11px] text-ui-text-muted flex-wrap lg:gap-4 lg:px-1.5">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-ui-surface-overlay/60 border border-ui-border" />
          <span>Empty</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-ui-accent/15 border border-ui-accent/30" />
          <span>Partial</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-ui-accent flex items-center justify-center text-ui-accent-contrast">
            <FaCheck size={6} className="text-ui-accent-contrast" />
          </div>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-ui-accent flex items-center justify-center text-ui-accent-contrast">
            <FaFire size={7} className="text-ui-accent-contrast" />
          </div>
          <span>100% Synergy</span>
        </div>
      </div>

      {hoveredCell && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-xs flex flex-col gap-0.5"
          style={{ left: hoveredCell.x, top: hoveredCell.y }}
        >
          <div className="font-bold text-ui-text">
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
              {formatAmount(hoveredCell.value)} / {formatAmount(hoveredCell.target)} {hoveredCell.unit}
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

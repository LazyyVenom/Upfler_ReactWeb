import { useMemo, useState } from "react";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { FaCheck, FaChartLine } from "react-icons/fa";

interface Props {
  stats: HabitStatsResponse;
  unitAbbreviation?: string;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const CELL = 13;

function getIntensityStyle(level: 0 | 1 | 2 | 3 | 4) {
  switch (level) {
    case 0:
      return {
        fill: "var(--ui-hover)",
        stroke: "var(--ui-border)",
        strokeWidth: 1,
        bgClass: "bg-ui-surface border-ui-border hover:border-ui-border-bold hover:bg-ui-hover",
        textClass: "text-ui-text-muted",
      };
    case 1:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 25%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 35%, transparent)",
        strokeWidth: 1,
        bgClass: "bg-ui-accent/15 border-ui-accent/35 hover:bg-ui-accent/25 hover:border-ui-accent",
        textClass: "text-ui-accent font-semibold",
      };
    case 2:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 50%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 60%, transparent)",
        strokeWidth: 1,
        bgClass: "bg-ui-accent/25 border-ui-accent/50 hover:bg-ui-accent/35 hover:border-ui-accent",
        textClass: "text-ui-accent font-semibold",
      };
    case 3:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 75%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 85%, transparent)",
        strokeWidth: 1,
        bgClass: "bg-ui-accent/40 border-ui-accent/65 hover:bg-ui-accent/50 hover:border-ui-accent",
        textClass: "text-ui-text-heading font-bold",
      };
    case 4:
      return {
        fill: "var(--ui-accent)",
        stroke: "var(--ui-accent)",
        strokeWidth: 1,
        bgClass: "bg-ui-accent/60 border-ui-accent hover:bg-ui-accent/70",
        textClass: "text-ui-text-heading font-bold",
      };
  }
}

function getOpacityLevel(value: number, maxValue: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0 || maxValue <= 0) return 0;
  const ratio = value / maxValue;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function HabitMonthCalendar({ stats, unitAbbreviation = "" }: Props) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    formattedDate: string;
    value: number;
  } | null>(null);

  const monthData = useMemo(() => {
    const startDate = new Date(stats.start_date + "T00:00:00");
    const year = startDate.getFullYear();
    const month = startDate.getMonth(); // 0-indexed

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const dataMap = new Map<string, number>(
      Object.entries(stats.data).map(([d, v]) => [d, v]),
    );

    const todayStr = new Date().toISOString().split("T")[0];

    const days: Array<{
      dayNum: number;
      dateKey: string;
      formattedDate: string;
      value: number;
      isToday: boolean;
      isFuture: boolean;
      isCompleted: boolean;
      level: 0 | 1 | 2 | 3 | 4;
    }> = [];

    let totalSum = 0;
    let completedCount = 0;
    const values = Object.values(stats.data);
    const maxValue = Math.max(1, ...values);

    for (let day = 1; day <= daysInMonth; day++) {
      const monthPadded = String(month + 1).padStart(2, "0");
      const dayPadded = String(day).padStart(2, "0");
      const dateKey = `${year}-${monthPadded}-${dayPadded}`;
      const value = dataMap.get(dateKey) ?? 0;
      const isCompleted = value > 0;
      const level = getOpacityLevel(value, maxValue);

      if (isCompleted) {
        completedCount++;
        totalSum += value;
      }

      const d = new Date(dateKey + "T00:00:00");
      const formattedDate = d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      days.push({
        dayNum: day,
        dateKey,
        formattedDate,
        value,
        isToday: dateKey === todayStr,
        isFuture: dateKey > todayStr,
        isCompleted,
        level,
      });
    }

    // Trailing days needed to fill the final 7-day row
    const totalSlotsUsed = firstDayIndex + daysInMonth;
    const trailingCount = (7 - (totalSlotsUsed % 7)) % 7;

    const completionRate = Math.round((completedCount / daysInMonth) * 100);
    const activeAverage =
      completedCount > 0 ? Math.round(totalSum / completedCount) : 0;

    return {
      year,
      month,
      monthName: MONTH_NAMES[month],
      firstDayIndex,
      daysInMonth,
      prevMonthDays,
      trailingCount,
      days,
      totalSum,
      completedCount,
      completionRate,
      activeAverage,
      maxValue,
    };
  }, [stats]);

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Month Header Banner */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-1">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-bold text-ui-text-heading">
            {monthData.monthName} {monthData.year}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-ui-accent/10 text-ui-accent font-semibold border border-ui-accent/20">
            {monthData.completedCount} / {monthData.daysInMonth} Days ({monthData.completionRate}%)
          </span>
        </div>

        {/* Quick Month Metrics */}
        <div className="flex items-center gap-3 text-xs text-ui-text-muted">
          {monthData.totalSum > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <FaChartLine className="text-ui-accent" />
              <span>Total:</span>
              <strong className="text-ui-text font-bold">
                {monthData.totalSum.toLocaleString()} {unitAbbreviation}
              </strong>
            </span>
          )}
        </div>
      </div>

      {/* 7-Column Day Headers */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
        {DAY_LABELS.map((day) => (
          <div
            key={day}
            className="text-[10px] sm:text-[11px] font-semibold text-ui-text-muted uppercase tracking-wider py-0.5"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 7-Column Compact Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {/* Leading muted days from previous month */}
        {Array.from({ length: monthData.firstDayIndex }).map((_, i) => {
          const prevDayNum = monthData.prevMonthDays - monthData.firstDayIndex + 1 + i;
          return (
            <div
              key={`prev-${i}`}
              className="h-8 sm:h-9 px-2 rounded-lg border border-ui-border/20 bg-ui-surface-raised/20 opacity-20 flex items-center justify-between select-none pointer-events-none"
            >
              <span className="text-[10px] text-ui-text-faded font-medium">
                {prevDayNum}
              </span>
            </div>
          );
        })}

        {/* Active Month days */}
        {monthData.days.map((d) => {
          const style = getIntensityStyle(d.level);

          return (
            <div
              key={d.dateKey}
              onMouseEnter={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setTooltip({
                  x: rect.left + rect.width / 2,
                  y: rect.top,
                  formattedDate: d.formattedDate,
                  value: d.value,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
              className={`h-8 sm:h-9 px-2 rounded-lg border transition-all flex items-center justify-between relative cursor-pointer ${
                d.isToday
                  ? "ring-2 ring-ui-accent border-ui-accent shadow-xs"
                  : ""
              } ${style.bgClass} ${d.isFuture ? "opacity-40" : ""}`}
            >
              {/* Day Number */}
              <span
                className={`text-[11px] sm:text-xs font-semibold leading-none ${
                  d.isToday
                    ? "text-ui-accent font-bold"
                    : d.isCompleted
                      ? style.textClass
                      : "text-ui-text-muted"
                }`}
              >
                {d.dayNum}
              </span>

              {/* Status Indicator */}
              {d.isCompleted ? (
                <span className="text-[9px] sm:text-[10px] text-ui-accent shrink-0 font-bold">
                  <FaCheck />
                </span>
              ) : d.isToday ? (
                <span className="w-1.5 h-1.5 rounded-full bg-ui-accent shrink-0 animate-pulse" />
              ) : null}
            </div>
          );
        })}

        {/* Trailing muted days for next month */}
        {Array.from({ length: monthData.trailingCount }).map((_, i) => (
          <div
            key={`next-${i}`}
            className="h-8 sm:h-9 px-2 rounded-lg border border-ui-border/20 bg-ui-surface-raised/20 opacity-20 flex items-center justify-between select-none pointer-events-none"
          >
            <span className="text-[10px] text-ui-text-faded font-medium">
              {i + 1}
            </span>
          </div>
        ))}
      </div>

      {/* Monthly Metrics & Heatmap Scale Footer */}
      <div className="flex items-center justify-between text-xs text-ui-text-muted pt-1.5 border-t border-ui-border flex-wrap gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] mr-0.5">Intensity: Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => {
            const swatch = getIntensityStyle(lvl);
            return (
              <svg key={lvl} width={CELL} height={CELL}>
                <rect
                  x={0.5}
                  y={0.5}
                  width={CELL - 1}
                  height={CELL - 1}
                  rx={2.5}
                  ry={2.5}
                  style={{
                    fill: swatch.fill,
                    stroke: swatch.stroke,
                    strokeWidth: swatch.strokeWidth,
                  }}
                />
              </svg>
            );
          })}
          <span className="text-[11px] ml-0.5">More</span>
        </div>

        {monthData.activeAverage > 0 && (
          <span className="text-ui-text-faded text-[11px]">
            Avg on active days:{" "}
            <strong className="text-ui-text font-bold">
              {monthData.activeAverage.toLocaleString()} {unitAbbreviation}
            </strong>
          </span>
        )}
      </div>

      {/* Floating Hover Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-2.5 py-1.5 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-xs text-ui-text pointer-events-none whitespace-nowrap flex flex-col gap-0.5"
          style={{
            left: tooltip.x,
            top: tooltip.y - 6,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="font-semibold text-ui-text-heading text-[11px]">
            {tooltip.formattedDate}
          </div>
          <div className="text-ui-text-muted text-[11px] flex items-center gap-1">
            {tooltip.value > 0 ? (
              <>
                <span className="font-bold text-ui-accent">
                  {tooltip.value.toLocaleString()}
                </span>
                <span>{unitAbbreviation || "completed"}</span>
                <span className="text-ui-success font-semibold ml-1 inline-flex items-center gap-1">
                  <FaCheck size={10} /> Done
                </span>
              </>
            ) : (
              <span className="text-ui-text-faded">No activity logged</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default HabitMonthCalendar;

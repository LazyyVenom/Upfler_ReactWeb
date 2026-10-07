import { useMemo, useState } from "react";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { resolveDayCell, type DayCell } from "@/features/analytics/utils/heatmap";
import { localDateKey } from "@/shared/utils/date";
import { FaChartLine, FaTrophy } from "react-icons/fa";

interface Props {
  stats: HabitStatsResponse;
  unitAbbreviation?: string;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CELL = 13;
const GAP = 3;
const STEP = CELL + GAP;

function getIntensityStyle(level: 0 | 1 | 2 | 3 | 4, skipped = false) {
  if (skipped) {
    return {
      fill: "var(--ui-surface-inset)",
      stroke: "var(--ui-border)",
      strokeWidth: 1,
    };
  }
  switch (level) {
    case 0:
      return {
        fill: "var(--ui-hover)",
        stroke: "var(--ui-border)",
        strokeWidth: 1,
      };
    case 1:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 25%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 35%, transparent)",
        strokeWidth: 1,
      };
    case 2:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 50%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 60%, transparent)",
        strokeWidth: 1,
      };
    case 3:
      return {
        fill: "color-mix(in srgb, var(--ui-accent) 75%, var(--ui-surface-raised))",
        stroke: "color-mix(in srgb, var(--ui-accent) 85%, transparent)",
        strokeWidth: 1,
      };
    case 4:
      return {
        fill: "var(--ui-accent)",
        stroke: "var(--ui-accent)",
        strokeWidth: 1,
      };
  }
}

function HabitYearHeatmap({ stats, unitAbbreviation = "" }: Props) {
  const unit = stats.unit_abbreviation ?? unitAbbreviation;
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    formattedDate: string;
    value: number;
    skipped: boolean;
  } | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const {
    weeks,
    monthMarkers,
    maxValue,
    yearLabel,
    totalSum,
    completedDays,
    totalDaysInRange,
    completionRate,
    activeAverage,
    overallAverage,
  } = useMemo(() => {
    const startDate = new Date(stats.start_date + "T00:00:00");
    const endDate = new Date(stats.end_date + "T00:00:00");

    const paddedStart = new Date(startDate);
    paddedStart.setDate(paddedStart.getDate() - paddedStart.getDay());

    const paddedEnd = new Date(endDate);
    if (paddedEnd.getDay() !== 6) {
      paddedEnd.setDate(paddedEnd.getDate() + (6 - paddedEnd.getDay()));
    }

    let totalSum = 0;
    let completedDays = 0;
    let totalDaysInRange = 0;

    const allDays: ({ date: string; value: number; inRange: boolean } & DayCell)[] = [];
    const cur = new Date(paddedStart);
    while (cur <= paddedEnd) {
      const key = localDateKey(cur);
      const inRange = cur >= startDate && cur <= endDate;
      const dayStat = inRange ? stats.days[key] : undefined;
      const value = inRange ? (dayStat?.value ?? stats.data[key] ?? 0) : 0;
      const cell = resolveDayCell(dayStat, stats.target_value);

      if (inRange) {
        totalDaysInRange++;
        if (value > 0) {
          completedDays++;
          totalSum += value;
        }
      }

      allDays.push({
        date: key,
        value,
        inRange,
        ...cell,
      });
      cur.setDate(cur.getDate() + 1);
    }

    const weeks: (typeof allDays[0])[][] = [];
    for (let i = 0; i < allDays.length; i += 7) {
      weeks.push(allDays.slice(i, i + 7));
    }

    const monthMarkers: { weekIdx: number; label: string }[] = [];
    let lastLabeledWeek = -999;
    let lastMonth = -1;

    weeks.forEach((week, wi) => {
      const firstInRangeDay = week.find((d) => d.inRange);
      if (!firstInRangeDay) return;

      const d = new Date(firstInRangeDay.date + "T00:00:00");
      const m = d.getMonth();

      const hasMonthStart = week.some((day) => {
        if (!day.inRange) return false;
        const dayDate = new Date(day.date + "T00:00:00");
        return dayDate.getDate() <= 7 && dayDate.getMonth() !== lastMonth;
      });

      if (hasMonthStart || (m !== lastMonth && wi === 0)) {
        if (wi - lastLabeledWeek >= 2) {
          monthMarkers.push({ weekIdx: wi, label: SHORT_MONTH_NAMES[m] });
          lastLabeledWeek = wi;
          lastMonth = m;
        }
      }
    });

    const maxValue = Math.max(1, ...allDays.map((d) => d.value));
    const completionRate =
      totalDaysInRange > 0 ? Math.round((completedDays / totalDaysInRange) * 100) : 0;
    const activeAverage =
      completedDays > 0 ? Math.round(totalSum / completedDays) : 0;
    const overallAverage =
      totalDaysInRange > 0 ? Math.round(totalSum / totalDaysInRange) : 0;

    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    const yearLabel =
      startYear === endYear ? `Year ${startYear}` : `${startYear} – ${endYear}`;

    return {
      weeks,
      monthMarkers,
      maxValue,
      yearLabel,
      totalSum,
      completedDays,
      totalDaysInRange,
      completionRate,
      activeAverage,
      overallAverage,
    };
  }, [stats]);

  const LABEL_TOP = 22;
  const LABEL_LEFT = 30;
  const svgWidth = weeks.length * STEP;
  const svgHeight = 7 * STEP;

  return (
    <div className="w-full flex flex-col gap-2.5">
      {/* Year Header Banner */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-1 border-b border-ui-border">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-bold text-ui-text-heading">
            {yearLabel}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-ui-accent/10 text-ui-accent font-semibold border border-ui-accent/20">
            {completedDays} / {totalDaysInRange} Days Logged ({completionRate}%)
          </span>
        </div>

        {/* Quick Year Metrics */}
        <div className="flex items-center gap-3 text-xs text-ui-text-muted">
          {totalSum > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <FaChartLine className="text-ui-accent" />
              <span>Total:</span>
              <strong className="text-ui-text font-bold">
                {totalSum.toLocaleString()} {unit}
              </strong>
            </span>
          )}
          {maxValue > 1 && (
            <span className="flex items-center gap-1 text-[11px]">
              <FaTrophy className="text-ui-accent" />
              <span>Peak day:</span>
              <strong className="text-ui-text font-bold">
                {maxValue.toLocaleString()} {unit}
              </strong>
            </span>
          )}
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-1">
        <div style={{ position: "relative", minWidth: Math.max(svgWidth + LABEL_LEFT + 8, 280) }}>
          {/* Day labels (Mon, Wed, Fri) */}
          <svg
            width={LABEL_LEFT}
            height={svgHeight + LABEL_TOP}
            className="absolute top-0 left-0 pointer-events-none"
          >
            {[1, 3, 5].map((dayIdx) => (
              <text
                key={dayIdx}
                x={LABEL_LEFT - 6}
                y={LABEL_TOP + dayIdx * STEP + CELL - 2}
                fontSize={9}
                textAnchor="end"
                style={{
                  fill: "var(--ui-text-faded)",
                  fontFamily: "inherit",
                  fontWeight: 500,
                }}
              >
                {DAY_LABELS[dayIdx]}
              </text>
            ))}
          </svg>

          {/* Main Grid */}
          <svg
            width={svgWidth + 4}
            height={svgHeight + LABEL_TOP}
            style={{ marginLeft: LABEL_LEFT }}
            className="overflow-visible"
          >
            {monthMarkers.map(({ weekIdx, label }) => (
              <text
                key={`${weekIdx}-${label}`}
                x={weekIdx * STEP}
                y={14}
                fontSize={10}
                style={{
                  fill: "var(--ui-text-muted)",
                  fontFamily: "inherit",
                  fontWeight: 600,
                }}
              >
                {label}
              </text>
            ))}

            {weeks.map((week, wi) =>
              week.map((day, di) => {
                if (!day.inRange) return null;

                const cellStyle = getIntensityStyle(day.level, day.skipped);
                const isHovered = hoveredDate === day.date;

                return (
                  <rect
                    key={day.date}
                    x={wi * STEP}
                    y={LABEL_TOP + di * STEP}
                    width={CELL}
                    height={CELL}
                    rx={2.5}
                    ry={2.5}
                    style={{
                      fill: cellStyle.fill,
                      stroke: isHovered ? "var(--ui-accent)" : cellStyle.stroke,
                      strokeWidth: isHovered ? 1.5 : cellStyle.strokeWidth,
                      cursor: "pointer",
                      transition: "transform 0.1s, stroke 0.1s",
                    }}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const d = new Date(day.date + "T00:00:00");
                      const formattedDate = d.toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      setHoveredDate(day.date);
                      setTooltip({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                        formattedDate,
                        value: day.value,
                        skipped: day.skipped,
                      });
                    }}
                    onMouseLeave={() => {
                      setHoveredDate(null);
                      setTooltip(null);
                    }}
                  />
                );
              }),
            )}
          </svg>
        </div>
      </div>

      {/* Footer Metrics & Legend */}
      <div className="flex items-center justify-between text-xs text-ui-text-muted pt-1.5 border-t border-ui-border flex-wrap gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] mr-0.5">Intensity: Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => {
            const style = getIntensityStyle(lvl);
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
                    fill: style.fill,
                    stroke: style.stroke,
                    strokeWidth: style.strokeWidth,
                  }}
                />
              </svg>
            );
          })}
          <span className="text-[11px] ml-0.5">More</span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-ui-text-faded flex-wrap">
          {activeAverage > 0 && (
            <span>
              Avg on active days:{" "}
              <strong className="text-ui-text font-bold">
                {activeAverage.toLocaleString()} {unit}
              </strong>
            </span>
          )}
          {overallAverage > 0 && (
            <span>
              (Daily avg:{" "}
              <strong className="text-ui-text font-semibold">
                {overallAverage.toLocaleString()} {unit}
              </strong>
              )
            </span>
          )}
        </div>
      </div>

      {/* Floating Hover Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-xs text-ui-text pointer-events-none whitespace-nowrap flex flex-col gap-0.5"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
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
                <span>{unit}</span>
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

export default HabitYearHeatmap;

import React, { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  useMultiHabitAnalyticsStore,
  type MultiHabitAnalyticsData,
} from "@/features/analytics/store/multiHabitAnalyticsStore";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { FaCheck } from "react-icons/fa";

interface MultiHabitComparativeChartProps {
  data: MultiHabitAnalyticsData;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    dataKey?: string;
    payload?: Record<string, unknown>;
  }>;
  label?: string;
}

const ComparativeCustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  // Sort descending by percentage
  const sorted = [...payload].sort((a, b) => (b.value || 0) - (a.value || 0));

  return (
    <div className="px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-[11px] flex flex-col gap-1.5 min-w-[170px] animate-in fade-in zoom-in-95 duration-75">
      <div className="font-semibold text-ui-text-heading border-b border-ui-border/70 pb-1 text-xs">
        {label}
      </div>

      <div className="flex flex-col gap-1 mt-0.5">
        {sorted.map((entry, idx) => {
          const val = entry.value ?? 0;
          const isFull = val >= 100;
          const HabitIcon = getHabitIconComponent(entry.name || "");

          return (
            <div key={idx} className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="shrink-0 flex items-center justify-center"
                  style={{ color: entry.color }}
                >
                  <HabitIcon size={10} />
                </span>
                <span className="text-ui-text truncate font-medium">
                  {entry.name}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0 tabular-nums">
                <span
                  className={`font-semibold ${
                    isFull ? "text-emerald-500 dark:text-emerald-400" : "text-ui-text"
                  }`}
                >
                  {val}%
                </span>
                {isFull && <FaCheck size={7} className="text-emerald-500" />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MultiHabitComparativeChart: React.FC<MultiHabitComparativeChartProps> = ({
  data,
}) => {
  const hiddenHabitIds = useMultiHabitAnalyticsStore((s) => s.hiddenHabitIds);
  const toggleHabitVisibility = useMultiHabitAnalyticsStore(
    (s) => s.toggleHabitVisibility
  );

  const [hoveredHabitId, setHoveredHabitId] = useState<string | null>(null);

  const { rows, dailySynergy } = data;

  // Build time-series data for Recharts
  const chartData = useMemo(() => {
    if (rows.length === 0 || dailySynergy.length === 0) return [];

    return dailySynergy.map((col, dayIdx) => {
      const point: Record<string, string | number> = {
        date: col.date,
        dayLabel: col.dayLabel,
      };

      rows.forEach((row) => {
        const dayLog = row.days[dayIdx];
        point[row.habit.template_id] = dayLog ? dayLog.percentage : 0;
      });

      return point;
    });
  }, [rows, dailySynergy]);

  const visibleRows = rows.filter(
    (r) => !hiddenHabitIds.has(r.habit.template_id)
  );

  const hasHiddenHabits = hiddenHabitIds.size > 0;

  const handleShowAll = () => {
    hiddenHabitIds.forEach((id) => toggleHabitVisibility(id));
  };

  if (rows.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 p-3.5 sm:p-4 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      {/* Header & Interactive Habit Legend */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs sm:text-sm font-semibold text-ui-text-heading">
            Comparative Velocity Trends
          </h2>
          {hasHiddenHabits && (
            <button
              type="button"
              onClick={handleShowAll}
              className="text-[10px] font-medium text-ui-accent hover:underline cursor-pointer"
            >
              Reset All
            </button>
          )}
        </div>

        {/* Interactive Legend Pills (micro tags) */}
        <div className="flex flex-wrap items-center gap-1">
          {rows.map((r) => {
            const isHidden = hiddenHabitIds.has(r.habit.template_id);
            const isHovered = hoveredHabitId === r.habit.template_id;
            const HabitIcon = getHabitIconComponent(r.habit.name);

            return (
              <button
                key={r.habit.template_id}
                type="button"
                onClick={() => toggleHabitVisibility(r.habit.template_id)}
                onMouseEnter={() => setHoveredHabitId(r.habit.template_id)}
                onMouseLeave={() => setHoveredHabitId(null)}
                title={
                  isHidden
                    ? `Show ${r.habit.name}`
                    : `Click to hide, hover to highlight`
                }
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer select-none ${
                  isHidden
                    ? "opacity-35 border-ui-border/60 bg-ui-surface-overlay/20 line-through text-ui-text-muted hover:opacity-60"
                    : isHovered
                    ? "border-ui-border-bold bg-ui-surface-raised shadow-xs text-ui-text scale-[1.02]"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold text-ui-text"
                }`}
              >
                <span
                  className="shrink-0 flex items-center justify-center"
                  style={{ color: isHidden ? undefined : r.theme.color }}
                >
                  <HabitIcon size={10} />
                </span>
                <span className="truncate max-w-[140px] sm:max-w-[170px]">
                  {r.habit.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="h-56 sm:h-64 w-full min-w-0 pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 16, left: 0, bottom: 2 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--ui-border)"
              strokeOpacity={0.4}
            />

            <XAxis
              dataKey="dayLabel"
              interval={0}
              tickLine={false}
              axisLine={false}
              dy={6}
              tick={{
                fontSize: 9,
                fill: "var(--ui-text-muted)",
              }}
              tickFormatter={(val: string, index: number) => {
                // Show "Sep 20" on first tick, just the day number "21", "22", etc. on others
                if (index === 0) return val;
                const parts = val.split(" ");
                return parts[1] || val;
              }}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              width={30}
              tickLine={false}
              axisLine={false}
              tick={{
                fontSize: 9,
                fill: "var(--ui-text-muted)",
              }}
              tickFormatter={(v) => `${v}%`}
            />

            <Tooltip content={<ComparativeCustomTooltip />} />

            {visibleRows.map((r) => {
              const isHovered = hoveredHabitId === r.habit.template_id;
              const isAnyHovered = hoveredHabitId !== null;
              const opacity = isHovered ? 1 : isAnyHovered ? 0.15 : 0.85;
              const strokeWidth = isHovered ? 2.25 : 1.5;

              return (
                <Area
                  key={r.habit.template_id}
                  type="monotone"
                  dataKey={r.habit.template_id}
                  name={r.habit.name}
                  stroke={r.theme.color}
                  strokeWidth={strokeWidth}
                  strokeOpacity={opacity}
                  fill="none"
                  dot={false}
                  activeDot={{
                    r: 3.5,
                    stroke: r.theme.color,
                    strokeWidth: 1.5,
                    fill: "var(--ui-surface)",
                  }}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MultiHabitComparativeChart;

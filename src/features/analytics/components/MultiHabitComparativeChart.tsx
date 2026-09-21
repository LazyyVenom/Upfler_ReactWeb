import React, { useMemo } from "react";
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
import { FaEye, FaEyeSlash } from "react-icons/fa";

interface MultiHabitComparativeChartProps {
  data: MultiHabitAnalyticsData;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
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

  return (
    <div className="px-3.5 py-2.5 rounded-xl bg-ui-surface border border-ui-border shadow-xl text-xs flex flex-col gap-1.5 min-w-[180px]">
      <div className="font-bold text-ui-text border-b border-ui-border/70 pb-1">
        {label}
      </div>
      <div className="flex flex-col gap-1">
        {payload.map((entry, idx) => {
          return (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-ui-text-muted truncate">
                  {entry.name}
                </span>
              </div>
              <span className="font-extrabold text-ui-text tabular-nums">
                {entry.value}%
              </span>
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

  const visibleRows = rows.filter((r) => !hiddenHabitIds.has(r.habit.template_id));

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      {/* Header & Interactive Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <h2 className="text-base font-bold text-ui-text-heading">
            Comparative Velocity Trends
          </h2>
          <p className="text-xs text-ui-text-muted mt-0.5">
            Normalized completion curves (0–100%) across all routines over time.
          </p>
        </div>

        {/* Interactive Legend Pills to toggle habits */}
        <div className="flex flex-wrap items-center gap-1.5">
          {rows.map((r) => {
            const isHidden = hiddenHabitIds.has(r.habit.template_id);
            return (
              <button
                key={r.habit.template_id}
                type="button"
                onClick={() => toggleHabitVisibility(r.habit.template_id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${
                  isHidden
                    ? "opacity-40 border-ui-border bg-ui-surface text-ui-text-muted hover:opacity-70"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold text-ui-text"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: r.theme.color }}
                />
                <span className="truncate max-w-[110px]">{r.habit.name}</span>
                {isHidden ? (
                  <FaEyeSlash size={10} className="text-ui-text-muted" />
                ) : (
                  <FaEye size={10} className="text-ui-text-muted opacity-60" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-64 sm:h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              {rows.map((r) => (
                <linearGradient
                  key={`grad-${r.habit.template_id}`}
                  id={`color-${r.habit.template_id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor={r.theme.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={r.theme.color} stopOpacity={0.0} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-ui-border/50"
            />

            <XAxis
              dataKey="dayLabel"
              tickLine={false}
              axisLine={false}
              className="text-[10px] fill-ui-text-muted font-medium"
              dy={8}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickLine={false}
              axisLine={false}
              className="text-[10px] fill-ui-text-muted font-medium"
              tickFormatter={(v) => `${v}%`}
            />

            <Tooltip content={<ComparativeCustomTooltip />} />

            {visibleRows.map((r) => (
              <Area
                key={r.habit.template_id}
                type="monotone"
                dataKey={r.habit.template_id}
                name={r.habit.name}
                stroke={r.theme.color}
                strokeWidth={2}
                fill={`url(#color-${r.habit.template_id})`}
                dot={{ r: 2.5, fill: r.theme.color, strokeWidth: 0 }}
                activeDot={{ r: 5, stroke: r.theme.color, strokeWidth: 2 }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MultiHabitComparativeChart;

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";

interface Props {
  stats: HabitStatsResponse;
  unitAbbreviation?: string;
}

interface ChartDataPoint {
  date: string;
  value: number;
  label: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-lg text-xs">
      <div className="font-semibold text-ui-text mb-0.5">{label}</div>
      <div className="text-ui-text-muted">
        Value:{" "}
        <span className="font-bold text-ui-text">{payload[0]?.value ?? 0}</span>
      </div>
    </div>
  );
}

function HabitTrendChart({ stats, unitAbbreviation = "" }: Props) {
  const chartData = useMemo<ChartDataPoint[]>(() => {
    const sorted = Object.entries(stats.data)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => {
        const d = new Date(date + "T00:00:00");
        const label = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        return { date, value, label };
      });
    return sorted;
  }, [stats.data]);

  if (chartData.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-xs text-ui-text-muted">
        No logged data for this period.
      </div>
    );
  }

  // Sample down for large datasets (show every Nth point for readability on year view)
  const maxPoints = 60;
  const displayData =
    chartData.length > maxPoints
      ? chartData.filter((_, i) => i % Math.ceil(chartData.length / maxPoints) === 0)
      : chartData;

  return (
    <div className="w-full h-52">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={displayData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="accentGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--ui-accent)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--ui-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--ui-border)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "var(--ui-text-muted)", fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--ui-text-muted)", fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
            unit={unitAbbreviation ? ` ${unitAbbreviation}` : ""}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "var(--ui-border)", strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--ui-accent)"
            strokeWidth={2}
            fill="url(#accentGradient)"
            dot={false}
            activeDot={{
              r: 4,
              stroke: "var(--ui-accent)",
              strokeWidth: 2,
              fill: "var(--ui-surface)",
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default HabitTrendChart;

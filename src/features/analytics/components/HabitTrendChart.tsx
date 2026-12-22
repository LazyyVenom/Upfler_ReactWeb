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
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";
import { hasOnlyWholeNumbers, yAxisWidth } from "../utils/chartAxis";

interface Props {
  data: Record<string, number>;
  unitAbbreviation?: string;
  heightClass?: string;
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
  unit?: string;
}

function CustomTooltip({ active, payload, label, unit }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value ?? 0;
  const suffix = unitLabel(value, unit);
  return (
    <div className="px-3 py-2 rounded-xl bg-ui-surface border border-ui-border shadow-lg text-xs">
      <div className="font-semibold text-ui-text mb-0.5">{label}</div>
      <div className="text-ui-text-muted">
        Value:{" "}
        <span className="font-bold text-ui-text">{formatAmount(value)}</span>
        {suffix ? ` ${suffix}` : ""}
      </div>
    </div>
  );
}

function HabitTrendChart({
  data,
  unitAbbreviation = "",
  heightClass = "h-52",
}: Props) {
  const chartData = useMemo<ChartDataPoint[]>(() => {
    const sorted = Object.entries(data)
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
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-xs text-ui-text-muted">
        No logged data for this period.
      </div>
    );
  }

  const maxPoints = 60;
  const displayData =
    chartData.length > maxPoints
      ? chartData.filter((_, i) => i % Math.ceil(chartData.length / maxPoints) === 0)
      : chartData;
  const values = displayData.map((d) => d.value);

  return (
    <div className={`w-full ${heightClass}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={displayData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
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
            width={yAxisWidth(values)}
            allowDecimals={!hasOnlyWholeNumbers(values)}
            tickFormatter={(v: number) => formatAmount(v)}
          />
          <Tooltip content={<CustomTooltip unit={unitAbbreviation} />} cursor={{ stroke: "var(--ui-border)", strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--ui-accent)"
            strokeWidth={2}
            fill="none"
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

import React from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  Tooltip,
} from "recharts";
import { FaFireAlt } from "react-icons/fa";
import { FiTrendingUp, FiCheck, FiAward, FiActivity } from "react-icons/fi";

const TREND_DATA = [
  { day: "Mon", value: 72, label: "Monday: 72%" },
  { day: "Tue", value: 85, label: "Tuesday: 85%" },
  { day: "Wed", value: 79, label: "Wednesday: 79%" },
  { day: "Thu", value: 92, label: "Thursday: 92%" },
  { day: "Fri", value: 88, label: "Friday: 88%" },
  { day: "Sat", value: 96, label: "Saturday: 96%" },
  { day: "Sun", value: 98, label: "Sunday: 98%" },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}

function TrendChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-2.5 py-1 rounded-lg bg-ui-surface border border-ui-border shadow-md text-xs">
      <span className="text-ui-text-muted">Rate: </span>
      <span className="font-semibold text-ui-text">{payload[0]?.value ?? 0}%</span>
    </div>
  );
}

export const HeroOverlappingGraphs: React.FC = () => {
  return (
    <div className="relative w-full max-w-[380px] sm:max-w-[420px] lg:ml-0 mx-auto select-none py-4">
      {/* ─── Card 1: Top / Background Offset Card (Habit Targets) ─── */}
      <div className="relative transform -rotate-2 -translate-y-1 sm:-translate-x-3 transition-transform duration-300 hover:rotate-0 hover:translate-x-0 z-0">
        <div className="rounded-2xl bg-ui-surface border border-ui-border-subtle p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-ui-surface-inset border border-ui-border-subtle flex items-center justify-center text-ui-accent">
                <FiActivity className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold text-ui-text">Daily Targets</span>
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ui-surface-inset border border-ui-border-subtle text-[11px] font-medium text-ui-text-secondary">
              <FaFireAlt className="w-2.5 h-2.5 text-ui-accent" />
              <span>28d streak</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Habit row 1 */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-ui-text font-medium flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-ui-bold text-ui-text-inverse inline-flex items-center justify-center text-[9px]">
                    <FiCheck className="w-2.5 h-2.5" />
                  </span>
                  Deep Work
                </span>
                <span className="text-[11px] text-ui-text-muted">45 / 45m</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-ui-surface-inset overflow-hidden">
                <div className="h-full bg-ui-accent rounded-full w-full" />
              </div>
            </div>

            {/* Habit row 2 */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-ui-text font-medium flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-ui-surface-inset border border-ui-border inline-flex items-center justify-center text-[9px] text-ui-accent">
                    <FiCheck className="w-2.5 h-2.5" />
                  </span>
                  Read 20 Pages
                </span>
                <span className="text-[11px] text-ui-text-muted">18 / 20p</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-ui-surface-inset overflow-hidden">
                <div className="h-full bg-ui-accent rounded-full w-[90%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Card 2: Primary / Foreground Graph Card (Consistency Trend) ─── */}
      <div className="relative -mt-6 sm:-mt-8 ml-3 sm:ml-6 z-10 transform transition-transform duration-300 hover:scale-[1.02]">
        <div className="rounded-2xl bg-ui-surface border border-ui-border p-4 sm:p-5 shadow-lg">
          {/* Card Header */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ui-text-muted font-medium mb-0.5">
                <FiTrendingUp className="w-3.5 h-3.5 text-ui-accent" />
                <span>Consistency Trend</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-ui-text">94.2%</span>
                <span className="text-xs font-semibold text-ui-success">+18% this week</span>
              </div>
            </div>
            <div className="px-2 py-1 rounded-lg bg-ui-surface-inset border border-ui-border-subtle text-[11px] font-medium text-ui-text-secondary">
              7 Days
            </div>
          </div>

          {/* Mini Area Chart */}
          <div className="w-full h-28 sm:h-32 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_DATA} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "var(--ui-text-muted)", fontFamily: "inherit" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <Tooltip content={<TrendChartTooltip />} cursor={{ stroke: "var(--ui-border)", strokeWidth: 1 }} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--ui-accent)"
                  strokeWidth={2}
                  fill="var(--ui-accent)"
                  fillOpacity={0.14}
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
        </div>
      </div>

      {/* ─── Card 3: Floating XP & Momentum Overlap Card ─── */}
      <div className="relative -mt-5 sm:-mt-6 ml-auto mr-2 sm:mr-0 w-48 sm:w-56 z-20 transform transition-transform duration-300 hover:scale-105">
        <div className="rounded-xl bg-ui-surface-raised border border-ui-border-bold/30 p-3 shadow-md">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md bg-ui-surface-inset border border-ui-border-subtle flex items-center justify-center text-ui-accent">
                <FiAward className="w-3 h-3" />
              </div>
              <span className="text-[11px] font-bold text-ui-text">Level 14</span>
            </div>
            <span className="text-[10px] font-semibold text-ui-accent">+150 XP today</span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-ui-surface-inset overflow-hidden mb-1">
            <div className="h-full bg-ui-accent rounded-full w-[85%]" />
          </div>

          <div className="flex justify-between items-center text-[10px] text-ui-text-muted">
            <span>Focus Master</span>
            <span>3,850 / 4,000 XP</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroOverlappingGraphs;

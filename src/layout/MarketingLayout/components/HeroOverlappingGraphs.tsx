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
import { Badge } from "@/shared/components/Badge/Badge";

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
    <div className="relative w-full max-w-[460px] sm:max-w-[520px] lg:ml-0 mx-auto select-none py-6">
      {/* ─── Card 1: Top / Background Offset Card (Habit Targets) ─── */}
      <div className="relative transform -rotate-2 -translate-y-2 sm:-translate-x-4 transition-transform duration-300 hover:rotate-0 hover:translate-x-0 z-0">
        <div className="rounded-2xl bg-ui-surface border border-ui-border-subtle p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-ui-surface-inset border border-ui-border-subtle flex items-center justify-center text-ui-accent">
                <FiActivity className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-ui-text">Daily Targets</span>
            </div>
            <Badge
              variant="accent-subtle"
              size="sm"
              pill
              icon={<FaFireAlt className="w-3 h-3" />}
            >
              28d streak
            </Badge>
          </div>

          <div className="space-y-3.5">
            {/* Habit row 1 */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-ui-text font-medium flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-ui-bold text-ui-text-inverse inline-flex items-center justify-center text-[10px]">
                    <FiCheck className="w-3 h-3" />
                  </span>
                  Deep Work
                </span>
                <span className="text-xs text-ui-text-muted">45 / 45m</span>
              </div>
              <div className="w-full h-2 rounded-full bg-ui-surface-inset overflow-hidden">
                <div className="h-full bg-ui-accent rounded-full w-full" />
              </div>
            </div>

            {/* Habit row 2 */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-ui-text font-medium flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-ui-surface-inset border border-ui-border inline-flex items-center justify-center text-[10px] text-ui-accent">
                    <FiCheck className="w-3 h-3" />
                  </span>
                  Read 20 Pages
                </span>
                <span className="text-xs text-ui-text-muted">18 / 20p</span>
              </div>
              <div className="w-full h-2 rounded-full bg-ui-surface-inset overflow-hidden">
                <div className="h-full bg-ui-accent rounded-full w-[90%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Card 2: Primary / Foreground Graph Card (Consistency Trend) ─── */}
      <div className="relative -mt-8 sm:-mt-10 ml-4 sm:ml-8 z-10 transform transition-transform duration-300 hover:scale-[1.02]">
        <div className="rounded-2xl bg-ui-surface border border-ui-border p-5 sm:p-7 shadow-lg">
          {/* Card Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-ui-text-muted font-medium mb-1">
                <FiTrendingUp className="w-4 h-4 text-ui-accent" />
                <span>Consistency Trend</span>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl sm:text-4xl font-bold tracking-tight text-ui-text">94.2%</span>
                <Badge variant="success" size="sm" pill>
                  +18% this week
                </Badge>
              </div>
            </div>
            <Badge variant="default" size="sm">
              7 Days
            </Badge>
          </div>

          {/* Mini Area Chart - 1.5X Taller */}
          <div className="w-full h-36 sm:h-44 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_DATA} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "var(--ui-text-muted)", fontFamily: "inherit" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <Tooltip content={<TrendChartTooltip />} cursor={{ stroke: "var(--ui-border)", strokeWidth: 1 }} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--ui-accent)"
                  strokeWidth={2.5}
                  fill="var(--ui-accent)"
                  fillOpacity={0.14}
                  dot={false}
                  activeDot={{
                    r: 5,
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
      <div className="relative -mt-6 sm:-mt-8 ml-auto mr-3 sm:mr-1 w-56 sm:w-68 z-20 transform transition-transform duration-300 hover:scale-105">
        <div className="rounded-xl bg-ui-surface-raised border border-ui-border-bold/30 p-4 shadow-md">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-ui-surface-inset border border-ui-border-subtle flex items-center justify-center text-ui-accent">
                <FiAward className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-ui-text">Level 14</span>
            </div>
            <Badge variant="accent-subtle" size="xs" pill>
              +150 XP today
            </Badge>
          </div>

          <div className="w-full h-2 rounded-full bg-ui-surface-inset overflow-hidden mb-1.5">
            <div className="h-full bg-ui-accent rounded-full w-[85%]" />
          </div>

          <div className="flex justify-between items-center text-[11px] text-ui-text-muted">
            <span>Focus Master</span>
            <span>3,850 / 4,000 XP</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroOverlappingGraphs;

import React, { useState } from "react";
import { FaFireAlt } from "react-icons/fa";
import { FiTrendingUp, FiCheck, FiAward, FiActivity } from "react-icons/fi";

const TREND_DATA = [
  { day: "Mon", value: 72 },
  { day: "Tue", value: 85 },
  { day: "Wed", value: 79 },
  { day: "Thu", value: 92 },
  { day: "Fri", value: 88 },
  { day: "Sat", value: 96 },
  { day: "Sun", value: 98 },
];

const CHART_W = 300;
const CHART_H = 100;
const CHART_PAD = 6;
const MIN_VALUE = 50;

const TREND_POINTS = TREND_DATA.map((d, i) => ({
  x: CHART_PAD + (i * (CHART_W - CHART_PAD * 2)) / (TREND_DATA.length - 1),
  y:
    CHART_H -
    ((d.value - MIN_VALUE) / (100 - MIN_VALUE)) * (CHART_H - CHART_PAD * 2) -
    CHART_PAD,
}));

function smoothPath(points: { x: number; y: number }[]) {
  return points.reduce((path, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const midX = (prev.x + p.x) / 2;
    return `${path} C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}`;
  }, "");
}

const TREND_LINE = smoothPath(TREND_POINTS);
const TREND_AREA = `${TREND_LINE} L ${TREND_POINTS[TREND_POINTS.length - 1].x} ${CHART_H} L ${TREND_POINTS[0].x} ${CHART_H} Z`;

function TrendChart() {
  const [active, setActive] = useState<number | null>(null);
  const activePoint = active === null ? null : TREND_POINTS[active];

  return (
    <div className="relative w-full h-full flex flex-col">
      <div className="relative flex-1" onMouseLeave={() => setActive(null)}>
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <path d={TREND_AREA} fill="var(--ui-accent)" fillOpacity={0.06} />
          <path
            d={TREND_LINE}
            fill="none"
            stroke="var(--ui-accent)"
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {activePoint && (
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={0}
              y2={CHART_H}
              stroke="var(--ui-border-bold)"
              strokeWidth={1}
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex">
          {TREND_DATA.map((d, i) => (
            <div
              key={d.day}
              className="flex-1 h-full cursor-crosshair"
              onMouseEnter={() => setActive(i)}
            />
          ))}
        </div>
        {activePoint && active !== null && (
          <>
            <span
              className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ui-accent bg-ui-surface pointer-events-none"
              style={{
                left: `${(activePoint.x / CHART_W) * 100}%`,
                top: `${(activePoint.y / CHART_H) * 100}%`,
              }}
            />
            <div
              className="absolute -translate-x-1/2 -translate-y-full -mt-3 px-2.5 py-1 rounded-lg bg-ui-surface-raised border border-ui-border shadow-md text-xs whitespace-nowrap pointer-events-none"
              style={{
                left: `${(activePoint.x / CHART_W) * 100}%`,
                top: `${(activePoint.y / CHART_H) * 100}%`,
              }}
            >
              <span className="text-ui-text-muted">Rate: </span>
              <span className="font-semibold text-ui-text">
                {TREND_DATA[active].value}%
              </span>
            </div>
          </>
        )}
      </div>
      <div className="flex justify-between pt-2.5 text-[11px] text-ui-text-faded">
        {TREND_DATA.map((d) => (
          <span key={d.day}>{d.day}</span>
        ))}
      </div>
    </div>
  );
}

const CARD =
  "rounded-2xl bg-ui-surface/90 backdrop-blur-sm border border-ui-border shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] lp-card";

function Floating({
  delay,
  depth,
  className = "",
  children,
}: {
  delay: number;
  depth: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`lp-float ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="lp-tilt" style={{ ["--depth" as string]: `${depth}px` }}>
        {children}
      </div>
    </div>
  );
}

function TargetRow({
  label,
  value,
  pct,
  done,
}: {
  label: string;
  value: string;
  pct: number;
  done: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-[13px] mb-2">
        <span className="text-ui-text font-medium flex items-center gap-2">
          <span
            className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${
              done
                ? "bg-ui-accent text-ui-accent-contrast"
                : "border border-ui-border-bold text-transparent"
            }`}
          >
            <FiCheck className="w-2.5 h-2.5" strokeWidth={3.5} />
          </span>
          {label}
        </span>
        <span className="text-xs text-ui-text-muted tabular-nums">{value}</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-ui-surface-overlay/60 overflow-hidden">
        <div
          className="h-full bg-ui-accent rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export const HeroOverlappingGraphs: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative w-[380px] flex flex-col gap-5 select-none"
    >
      <Floating delay={0} depth={14} className="w-[330px]">
        <div className={`${CARD} p-5 -rotate-2`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-ui-surface-inset border border-ui-border flex items-center justify-center text-ui-text">
                <FiActivity className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-ui-text">
                Daily targets
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ui-border bg-ui-surface-inset px-2.5 py-1 text-[11px] font-semibold text-ui-text tabular-nums">
              <FaFireAlt className="w-3 h-3" />
              28d
            </span>
          </div>
          <div className="space-y-3.5">
            <TargetRow label="Deep Work" value="45 / 45m" pct={100} done />
            <TargetRow
              label="Read 20 pages"
              value="18 / 20"
              pct={90}
              done={false}
            />
          </div>
        </div>
      </Floating>

      <Floating delay={-2.3} depth={8} className="w-[360px] ml-5">
        <div className={`${CARD} p-6`}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-ui-text-muted font-medium mb-1.5">
                <FiTrendingUp className="w-3.5 h-3.5 text-ui-text" />
                <span>Consistency</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight text-ui-text tabular-nums">
                  94.2%
                </span>
                <span className="text-xs font-medium text-ui-text-muted">
                  +18%
                </span>
              </div>
            </div>
            <span className="rounded-md border border-ui-border px-2 py-0.5 text-[11px] font-medium text-ui-text-muted">
              7 days
            </span>
          </div>
          <div className="w-full h-32">
            <TrendChart />
          </div>
        </div>
      </Floating>

      <Floating delay={-4.6} depth={18} className="w-[290px] ml-auto -mr-2">
        <div className={`${CARD} p-4 rotate-1`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-ui-accent text-ui-accent-contrast flex items-center justify-center">
                <FiAward className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold text-ui-text">Level 14</div>
                <div className="text-[11px] text-ui-text-muted">Commander</div>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-ui-text tabular-nums">
              +150 XP
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-ui-surface-overlay/60 overflow-hidden mb-1.5">
            <div className="h-full bg-ui-accent rounded-full w-[62%]" />
          </div>
          <div className="flex justify-end text-[11px] text-ui-text-faded tabular-nums">
            2,480 / 4,000 XP
          </div>
        </div>
      </Floating>
    </div>
  );
};

export default HeroOverlappingGraphs;

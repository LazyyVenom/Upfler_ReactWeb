import React, { useState, useMemo } from "react";
import { UserAvatar } from "@/features/avatar";

const AVATAR_SEEDS = [
  "alex_zen",
  "sarah_code",
  "marcus_fit",
  "elena_r",
  "kai_focus",
  "maya_reads",
  "david_build",
  "chloe_art",
];

// Connection edges across avatars (pairs of indices)
const CONNECTIONS: [number, number][] = [
  // Perimeter links
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  // Cross-network links connecting avatars across the orbit
  [0, 3],
  [1, 4],
  [2, 5],
  [3, 6],
  [4, 7],
  [5, 0],
  [0, 4],
  [1, 6],
  [2, 7],
  [3, 5],
];

// Subset of cross-connections with animated data packets traveling along them
const ACTIVE_PULSE_CONNECTIONS = [
  [0, 3],
  [1, 4],
  [2, 5],
  [4, 7],
  [0, 4],
  [3, 6],
];

export const HeroAvatarOrbit: React.FC = () => {
  // Semicircle geometry (1.5X scale: RADIUS 280px, AVATAR_SIZE 108px)
  const RADIUS = 280;
  const AVATAR_SIZE = 108;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Precompute avatar positions relative to the orbit center (RADIUS, RADIUS)
  const nodePositions = useMemo(() => {
    return AVATAR_SEEDS.map((_, index) => {
      const angle = (index * 360) / AVATAR_SEEDS.length;
      const radians = (angle * Math.PI) / 180;
      return {
        x: RADIUS + Math.round(RADIUS * Math.cos(radians)),
        y: RADIUS + Math.round(RADIUS * Math.sin(radians)),
      };
    });
  }, [RADIUS]);

  return (
    <div
      style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
      className="relative flex items-center justify-end select-none pointer-events-none"
    >
      <style>{`
        @keyframes heroOrbit {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes heroCounterOrbit {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(-360deg);
          }
        }
        .animate-hero-orbit {
          animation: heroOrbit 50s linear infinite;
        }
        .animate-hero-counter-orbit {
          animation: heroCounterOrbit 50s linear infinite;
        }
      `}</style>

      {/* ─── Semicircle Arc Guide Line ─── */}
      <div
        style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
        className="absolute right-0 top-0 rounded-l-full border-l-2 border-t-2 border-b-2 border-ui-border-bold/50 pointer-events-none"
      />

      {/* ─── Orbiting Network Graph Container (Center anchored on right edge) ─── */}
      <div
        style={{
          width: `${RADIUS * 2}px`,
          height: `${RADIUS * 2}px`,
          position: "absolute",
          right: `-${RADIUS}px`,
          top: "50%",
          marginTop: `-${RADIUS}px`,
        }}
        className="animate-hero-orbit"
      >
        {/* ─── SVG Connections Across Avatars (Graph Edges & Pulses) ─── */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Connection Lines (Noticeable at rest, highlighting on hover) */}
          {CONNECTIONS.map(([a, b], idx) => {
            const posA = nodePositions[a];
            const posB = nodePositions[b];
            const isConnectedToHovered =
              hoveredIndex !== null && (a === hoveredIndex || b === hoveredIndex);
            const isCross = Math.abs(a - b) !== 1 && Math.abs(a - b) !== 7;
            const hasPulse = ACTIVE_PULSE_CONNECTIONS.some(
              ([pa, pb]) => (pa === a && pb === b) || (pa === b && pb === a)
            );

            return (
              <line
                key={`line-${idx}`}
                x1={posA.x}
                y1={posA.y}
                x2={posB.x}
                y2={posB.y}
                stroke={
                  isConnectedToHovered
                    ? "var(--ui-accent)"
                    : hasPulse
                    ? "var(--ui-accent)"
                    : "var(--ui-border-bold)"
                }
                strokeWidth={isConnectedToHovered ? 2.5 : isCross ? 1.6 : 2}
                strokeOpacity={
                  isConnectedToHovered
                    ? 1
                    : hoveredIndex !== null
                    ? 0.18
                    : hasPulse
                    ? 0.55
                    : isCross
                    ? 0.45
                    : 0.75
                }
                strokeDasharray={isCross ? "5 4" : undefined}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Dynamic Traveling Data Pulses Across Connections */}
          {ACTIVE_PULSE_CONNECTIONS.map(([a, b], idx) => {
            const posA = nodePositions[a];
            const posB = nodePositions[b];
            const dur = 3.2 + (idx % 3) * 0.7;

            return (
              <g key={`pulse-group-${idx}`}>
                {/* Soft glow halo */}
                <circle r="7" fill="var(--ui-accent)" opacity="0.3">
                  <animateMotion
                    dur={`${dur}s`}
                    repeatCount="indefinite"
                    path={`M ${posA.x} ${posA.y} L ${posB.x} ${posB.y}`}
                  />
                </circle>
                {/* Bright core packet */}
                <circle r="4" fill="var(--ui-accent)" opacity="0.95">
                  <animateMotion
                    dur={`${dur}s`}
                    repeatCount="indefinite"
                    path={`M ${posA.x} ${posA.y} L ${posB.x} ${posB.y}`}
                  />
                </circle>
              </g>
            );
          })}

          {/* Node Hub Pins at each avatar coordinate */}
          {nodePositions.map((pos, i) => (
            <circle
              key={`pin-${i}`}
              cx={pos.x}
              cy={pos.y}
              r={hoveredIndex === i ? 6 : 4.5}
              fill="var(--ui-accent)"
              stroke="var(--ui-surface)"
              strokeWidth="2"
              className="transition-all duration-200"
            />
          ))}
        </svg>

        {/* ─── 1.5X Avatars (Clean Nodes with Permanent Connection Ring) ─── */}
        {AVATAR_SEEDS.map((seed, index) => {
          const pos = nodePositions[index];

          return (
            <div
              key={seed}
              style={{
                position: "absolute",
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: "translate(-50%, -50%)",
              }}
              className="pointer-events-auto"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Counter-rotating container keeps avatar upright */}
              <div className="animate-hero-counter-orbit relative transition-transform duration-300 hover:scale-108 cursor-pointer">
                {/* Connection Node Ring around Avatar (Noticeable at rest, glows on hover) */}
                <div
                  className={`absolute -inset-1.5 rounded-full border-2 transition-all duration-300 pointer-events-none ${
                    hoveredIndex === index
                      ? "border-ui-accent opacity-100 scale-105"
                      : "border-ui-accent/40 opacity-75 scale-100"
                  }`}
                />

                {/* 1.5X User Avatar */}
                <UserAvatar
                  username={seed}
                  size={AVATAR_SIZE}
                  className={`border-2 transition-colors duration-300 bg-ui-surface shadow-md rounded-full overflow-hidden ${
                    hoveredIndex === index ? "border-ui-accent" : "border-ui-border-bold/80"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeroAvatarOrbit;

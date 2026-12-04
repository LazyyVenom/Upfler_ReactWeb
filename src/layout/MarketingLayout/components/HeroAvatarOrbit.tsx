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

const CONNECTIONS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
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

const ACTIVE_PULSE_CONNECTIONS = [
  [0, 3],
  [1, 4],
  [2, 5],
  [4, 7],
  [0, 4],
  [3, 6],
];

export const HeroAvatarOrbit: React.FC = () => {
  const RADIUS = 270;
  const AVATAR_SIZE = 96;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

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
      aria-hidden="true"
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
        @media (prefers-reduced-motion: reduce) {
          .animate-hero-orbit,
          .animate-hero-counter-orbit {
            animation: none;
          }
          .hero-orbit-pulse {
            display: none;
          }
        }
      `}</style>

      <div
        style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
        className="absolute right-0 top-0 rounded-l-full border-l border-t border-b border-ui-text/15 pointer-events-none"
      />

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
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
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
                stroke="var(--ui-text)"
                strokeWidth={isConnectedToHovered ? 1.75 : isCross ? 1 : 1.25}
                strokeOpacity={
                  isConnectedToHovered
                    ? 0.7
                    : hoveredIndex !== null
                    ? 0.06
                    : hasPulse
                    ? 0.22
                    : isCross
                    ? 0.12
                    : 0.18
                }
                strokeDasharray={isCross ? "5 4" : undefined}
                className={`transition-all duration-300 ${
                  hoveredIndex === null ? "lp-line-pulse" : ""
                }`}
                style={{ animationDelay: `${(idx * 0.37) % 5}s` }}
              />
            );
          })}

          {ACTIVE_PULSE_CONNECTIONS.map(([a, b], idx) => {
            const posA = nodePositions[a];
            const posB = nodePositions[b];
            const dur = 3.2 + (idx % 3) * 0.7;

            return (
              <circle
                key={`pulse-${idx}`}
                r="2.5"
                fill="var(--ui-accent)"
                opacity={0.85}
                className="hero-orbit-pulse"
              >
                <animateMotion
                  dur={`${dur}s`}
                  repeatCount="indefinite"
                  path={`M ${posA.x} ${posA.y} L ${posB.x} ${posB.y}`}
                />
              </circle>
            );
          })}
        </svg>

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
              <div className="animate-hero-counter-orbit relative">
                <div
                  className="lp-float"
                  style={{ animationDelay: `${-index * 0.9}s` }}
                >
                  <div className="rounded-full ring-0 ring-ui-accent/20 transition-[scale,box-shadow] duration-200 ease-out hover:scale-108 hover:ring-4 cursor-pointer">
                    <UserAvatar
                      username={seed}
                      size={AVATAR_SIZE}
                      className={`border-2 transition-colors duration-200 bg-ui-surface shadow-lg rounded-full overflow-hidden ${
                        hoveredIndex === index ? "border-ui-accent" : "border-ui-border-bold"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeroAvatarOrbit;

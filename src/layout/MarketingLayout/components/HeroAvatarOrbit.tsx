import React from "react";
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

export const HeroAvatarOrbit: React.FC = () => {
  // Semicircle dimensions (width = RADIUS, diameter = RADIUS * 2)
  const RADIUS = 240;
  const AVATAR_SIZE = 72;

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
          animation: heroOrbit 40s linear infinite;
        }
        .animate-hero-counter-orbit {
          animation: heroCounterOrbit 40s linear infinite;
        }
      `}</style>

      {/* ─── Simple Semicircle Arc Guide Line ─── */}
      <div
        style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
        className="absolute right-0 top-0 rounded-l-full border-l border-t border-b border-ui-border-subtle/80 pointer-events-none"
      />

      {/* ─── Orbiting Avatars (Center anchored directly on the right edge) ─── */}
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
        {AVATAR_SEEDS.map((seed, index) => {
          const angle = (index * 360) / AVATAR_SEEDS.length;
          const radians = (angle * Math.PI) / 180;
          const x = Math.round(RADIUS * Math.cos(radians));
          const y = Math.round(RADIUS * Math.sin(radians));

          return (
            <div
              key={seed}
              style={{
                position: "absolute",
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: "translate(-50%, -50%)",
              }}
              className="pointer-events-auto"
            >
              {/* Counter-rotating container keeps avatar upright */}
              <div className="animate-hero-counter-orbit transition-transform duration-300 hover:scale-110 cursor-pointer">
                <UserAvatar
                  username={seed}
                  size={AVATAR_SIZE}
                  className="border border-ui-border bg-ui-surface shadow-sm"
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

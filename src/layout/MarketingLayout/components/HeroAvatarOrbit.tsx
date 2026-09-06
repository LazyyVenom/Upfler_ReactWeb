import React, { useState } from "react";
import { FaFireAlt } from "react-icons/fa";
import { UserAvatar } from "@/features/avatar";

interface OrbitMember {
  id: string;
  username: string;
  name: string;
  streak: number;
  habit: string;
  role: string;
}

const COMMUNITY_MEMBERS: OrbitMember[] = [
  {
    id: "1",
    username: "alex_zen",
    name: "Alex K.",
    streak: 45,
    habit: "Deep Work",
    role: "Focus Lead",
  },
  {
    id: "2",
    username: "sarah_code",
    name: "Sarah T.",
    streak: 32,
    habit: "Daily Code",
    role: "Engineer",
  },
  {
    id: "3",
    username: "marcus_fit",
    name: "Marcus L.",
    streak: 60,
    habit: "Morning Run",
    role: "Athlete",
  },
  {
    id: "4",
    username: "elena_r",
    name: "Elena R.",
    streak: 28,
    habit: "Mindfulness",
    role: "Designer",
  },
  {
    id: "5",
    username: "kai_focus",
    name: "Kai S.",
    streak: 51,
    habit: "Writing",
    role: "Author",
  },
  {
    id: "6",
    username: "maya_reads",
    name: "Maya N.",
    streak: 19,
    habit: "Reading",
    role: "Researcher",
  },
  {
    id: "7",
    username: "david_build",
    name: "David M.",
    streak: 38,
    habit: "Building",
    role: "Founder",
  },
  {
    id: "8",
    username: "chloe_art",
    name: "Chloe W.",
    streak: 24,
    habit: "Design",
    role: "Creator",
  },
];

export const HeroAvatarOrbit: React.FC = () => {
  const [activeMember, setActiveMember] = useState<OrbitMember | null>(null);

  // Semicircle radius in px (width = RADIUS, diameter = RADIUS * 2)
  const RADIUS = 280;
  const AVATAR_SIZE = 56;

  return (
    <div
      style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
      className="relative flex items-center justify-end select-none group"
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
          animation: heroOrbit 42s linear infinite;
        }
        .animate-hero-counter-orbit {
          animation: heroCounterOrbit 42s linear infinite;
        }
        .group:hover .animate-hero-orbit,
        .group:hover .animate-hero-counter-orbit {
          animation-play-state: paused;
        }
      `}</style>

      {/* ─── Diameter Line (Straight edge connected flush to the right side) ─── */}
      <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-ui-border pointer-events-none z-10" />

      {/* ─── Primary Outer Semicircle Track ─── */}
      <div
        style={{ width: `${RADIUS}px`, height: `${RADIUS * 2}px` }}
        className="absolute right-0 top-0 rounded-l-full border-l-2 border-t-2 border-b-2 border-ui-border pointer-events-none"
      />

      {/* ─── Secondary Dashed Semicircle Track ─── */}
      <div
        style={{
          width: `${Math.round(RADIUS * 0.72)}px`,
          height: `${Math.round(RADIUS * 1.44)}px`,
        }}
        className="absolute right-0 top-1/2 -translate-y-1/2 rounded-l-full border-l border-t border-b border-dashed border-ui-border-subtle/80 pointer-events-none"
      />

      {/* ─── Inner Subtle Concentric Semicircle Track ─── */}
      <div
        style={{
          width: `${Math.round(RADIUS * 0.44)}px`,
          height: `${Math.round(RADIUS * 0.88)}px`,
        }}
        className="absolute right-0 top-1/2 -translate-y-1/2 rounded-l-full border-l border-t border-b border-ui-border-subtle/50 pointer-events-none"
      />

      {/* ─── Orbiting Avatars Layer (Center anchored directly on the right edge) ─── */}
      <div
        style={{
          width: `${RADIUS * 2}px`,
          height: `${RADIUS * 2}px`,
          position: "absolute",
          right: `-${RADIUS}px`,
          top: "50%",
          marginTop: `-${RADIUS}px`,
        }}
        className="animate-hero-orbit pointer-events-none"
      >
        {COMMUNITY_MEMBERS.map((member, index) => {
          const angle = (index * 360) / COMMUNITY_MEMBERS.length;
          const radians = (angle * Math.PI) / 180;
          const x = Math.round(RADIUS * Math.cos(radians));
          const y = Math.round(RADIUS * Math.sin(radians));

          const isHovered = activeMember?.id === member.id;

          return (
            <div
              key={member.id}
              style={{
                position: "absolute",
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: "translate(-50%, -50%)",
              }}
              className="pointer-events-auto"
            >
              {/* Counter-rotating container keeps avatar and badges upright */}
              <div
                className="animate-hero-counter-orbit relative group/avatar cursor-pointer"
                onMouseEnter={() => setActiveMember(member)}
                onMouseLeave={() => setActiveMember(null)}
                onClick={() => setActiveMember(member)}
              >
                <div
                  className={`relative p-1 rounded-full transition-all duration-300 ${
                    isHovered
                      ? "ring-2 ring-ui-accent scale-110 shadow-xl"
                      : "hover:scale-105"
                  }`}
                >
                  <UserAvatar
                    username={member.username}
                    name={member.name}
                    size={AVATAR_SIZE}
                    className="border-2 border-ui-surface bg-ui-surface shadow-md"
                  />

                  {/* Micro Streak Badge */}
                  <div className="absolute -bottom-1 -right-0.5 px-2 py-0.5 rounded-full bg-ui-bold text-ui-text-inverse border border-ui-surface text-[10px] font-bold flex items-center gap-1 shadow-xs">
                    <FaFireAlt className="w-2.5 h-2.5 text-ui-accent" />
                    <span>{member.streak}d</span>
                  </div>
                </div>

                {/* Popover Card on Hover (opens inward towards the screen) */}
                {isHovered && (
                  <div className="absolute right-full top-1/2 -translate-y-1/2 mr-4 w-48 p-3 rounded-2xl bg-ui-surface-raised border border-ui-border-bold/40 shadow-2xl z-50 text-left pointer-events-none">
                    <div className="font-semibold text-sm text-ui-text truncate">
                      {member.name}
                    </div>
                    <div className="text-xs text-ui-text-muted truncate">
                      @{member.username}
                    </div>

                    <div className="mt-2 pt-2 border-t border-ui-border-subtle space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-ui-text-muted">Focus:</span>
                        <span className="font-medium text-ui-text truncate max-w-[90px]">
                          {member.habit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-ui-text-muted">Streak:</span>
                        <span className="font-semibold text-ui-accent flex items-center gap-1">
                          <FaFireAlt className="w-3 h-3" />
                          {member.streak} days
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeroAvatarOrbit;

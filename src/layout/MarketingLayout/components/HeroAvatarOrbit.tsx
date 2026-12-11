import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { FaFireAlt } from "react-icons/fa";
import { FiAward, FiCheck, FiZap } from "react-icons/fi";
import type { IconType } from "react-icons";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";

type Friend = {
  username: string;
  x: number;
  y: number;
  size: number;
  streak: number;
  level: number;
  today: string;
  event: { Icon: IconType; label: string };
};

const WIDTH = 400;
const HEIGHT = 560;

const FRIENDS: Friend[] = [
  { username: "maya_reads", x: 217, y: 280, size: 108, streak: 41, level: 12, today: "Read 20 pages", event: { Icon: FaFireAlt, label: "41-day streak" } },
  { username: "kai_focus", x: 83, y: 118, size: 84, streak: 17, level: 9, today: "3h deep work", event: { Icon: FiZap, label: "+40 XP" } },
  { username: "alex_zen", x: 318, y: 84, size: 76, streak: 63, level: 15, today: "Meditate 15m", event: { Icon: FiCheck, label: "Meditated" } },
  { username: "marcus_fit", x: 348, y: 318, size: 80, streak: 28, level: 11, today: "Morning run 5km", event: { Icon: FiCheck, label: "Ran 5.2 km" } },
  { username: "sarah_code", x: 73, y: 410, size: 82, streak: 9, level: 7, today: "Code 60m", event: { Icon: FiAward, label: "Level 7" } },
  { username: "elena_r", x: 261, y: 486, size: 74, streak: 112, level: 19, today: "Journal", event: { Icon: FaFireAlt, label: "112 days" } },
  { username: "david_build", x: 52, y: 262, size: 62, streak: 5, level: 4, today: "Plan the day", event: { Icon: FiZap, label: "+15 XP" } },
];

const EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
  [1, 2], [2, 3], [3, 5], [5, 4], [4, 6], [6, 1],
];

const CYCLE_MS = 2600;

function curve(a: Friend, b: Friend) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(26, len * 0.12);
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return { forward: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`, backward: `M ${b.x} ${b.y} Q ${cx} ${cy} ${a.x} ${a.y}` };
}

export const HeroAvatarOrbit: React.FC = () => {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const paths = useMemo(() => EDGES.map(([a, b]) => curve(FRIENDS[a], FRIENDS[b])), []);

  useEffect(() => {
    if (reduce || hovered !== null) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % FRIENDS.length);
      setTick((t) => t + 1);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [reduce, hovered]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--px", `${(-nx * 18).toFixed(1)}px`);
        el.style.setProperty("--py", `${(-ny * 14).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce]);

  const focus = hovered ?? (reduce ? null : active);

  return (
    <div
      ref={rootRef}
      style={{ width: WIDTH, height: HEIGHT }}
      className="lp-net relative select-none"
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute inset-0 overflow-visible pointer-events-none text-ui-text"
        aria-hidden="true"
      >
        {EDGES.map(([a, b], i) => {
          const lit = focus !== null && (a === focus || b === focus);
          const dim = hovered !== null && !lit;
          return (
            <path
              key={`e-${a}-${b}`}
              d={paths[i].forward}
              fill="none"
              stroke="currentColor"
              strokeWidth={lit ? 1.4 : 1}
              strokeOpacity={lit ? 0.55 : dim ? 0.06 : 0.16}
              className="transition-[stroke-opacity,stroke-width] duration-300 ease-out"
            />
          );
        })}

        {!reduce &&
          focus !== null &&
          EDGES.map(([a, b], i) => {
            if (a !== focus && b !== focus) return null;
            const d = a === focus ? paths[i].forward : paths[i].backward;
            return (
              <circle key={`p-${tick}-${hovered}-${i}`} r={2.6} fill="currentColor">
                <animateMotion dur="1.1s" path={d} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="1.1s" fill="freeze" />
              </circle>
            );
          })}

        {!reduce &&
          EDGES.slice(6).map(([a, b], i) => (
            <circle key={`amb-${a}-${b}`} r={1.6} fill="currentColor" opacity={0.5}>
              <animateMotion dur={`${5 + i * 0.7}s`} begin={`-${i * 0.9}s`} repeatCount="indefinite" path={paths[i + 6].forward} />
            </circle>
          ))}
      </svg>

      {FRIENDS.map((f, i) => {
        const isFocus = focus === i;
        const dim = hovered !== null && hovered !== i;
        const chipLeft = f.x > WIDTH / 2;
        return (
          <div
            key={f.username}
            style={{ left: f.x, top: f.y, width: f.size, height: f.size }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${dim ? "opacity-40" : "opacity-100"} ${isFocus ? "z-20" : "z-0"}`}
          >
            <div className="lp-float h-full w-full" style={{ animationDelay: `${-i * 1.1}s` }}>
              {isFocus && !reduce && (
                <span key={`ring-${tick}-${hovered}`} className="lp-sonar absolute inset-0 rounded-full border border-ui-text/60 pointer-events-none" />
              )}
              <button
                type="button"
                aria-label={`@${f.username}, ${f.streak}-day streak`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                className={`lp-node relative block h-full w-full rounded-full p-[3px] cursor-pointer bg-ui-surface outline-none transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isFocus
                    ? "scale-[1.08] shadow-[0_0_0_1.5px_var(--ui-text),0_0_36px_-4px_color-mix(in_srgb,var(--ui-text)_45%,transparent)]"
                    : "shadow-[0_0_0_1px_var(--ui-border-bold),0_14px_30px_-14px_rgb(0_0_0/0.6)]"
                }`}
              >
                <UserAvatar username={f.username} size={f.size - 6} className="rounded-full overflow-hidden" />
              </button>

              <div
                className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap pointer-events-none transition-[opacity,translate] duration-300 ease-out ${
                  chipLeft ? "right-full mr-3" : "left-full ml-3"
                } ${isFocus ? "opacity-100 translate-x-0" : `opacity-0 ${chipLeft ? "translate-x-2" : "-translate-x-2"}`}`}
              >
                {hovered === i ? (
                  <div className="rounded-2xl border border-ui-border-bold bg-ui-surface/95 backdrop-blur px-3.5 py-3 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)] min-w-[11.5rem]">
                    <div className="text-[13px] font-semibold text-ui-text">@{f.username}</div>
                    <div className="mt-2 flex items-center gap-3 text-[12px] text-ui-text-secondary">
                      <span className="inline-flex items-center gap-1"><FaFireAlt className="w-3 h-3" />{f.streak}d</span>
                      <span className="inline-flex items-center gap-1"><FiAward className="w-3 h-3" />Lv {f.level}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[12px] text-ui-text-muted">
                      <FiCheck className="w-3 h-3 text-ui-text" />
                      Today: {f.today}
                    </div>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-ui-border-bold bg-ui-surface/95 backdrop-blur px-2.5 py-1 text-[12px] font-medium text-ui-text shadow-[0_10px_24px_-12px_rgb(0_0_0/0.7)]">
                    <f.event.Icon className="w-3 h-3" />
                    {f.event.label}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HeroAvatarOrbit;

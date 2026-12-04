import type { ReactNode } from "react";
import { FaFireAlt } from "react-icons/fa";
import { FiAward, FiBookOpen, FiCheck, FiClock, FiGrid, FiHeart } from "react-icons/fi";
import type { IconType } from "react-icons";
import PixelPetSvg from "@/features/pets/components/PixelPetSvg";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const HEAT_WEEKS = 22;
const HEAT_CELLS = Array.from({ length: HEAT_WEEKS * 7 }, (_, i) => {
  if (i >= HEAT_WEEKS * 7 - 28) return i % 5 === 0 ? 2 : 3;
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const r = n - Math.floor(n);
  if (r < 0.22) return 0;
  if (r < 0.45) return 1;
  if (r < 0.72) return 2;
  return 3;
});

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

const HEAT_LEVEL = [
  "bg-ui-surface-overlay/50",
  "bg-ui-accent/15 group-hover:bg-ui-accent/25",
  "bg-ui-accent/40 group-hover:bg-ui-accent/55",
  "bg-ui-accent/80 group-hover:bg-ui-accent",
];

function Tile({
  icon: Icon,
  title,
  body,
  children,
  className = "",
  delay = 0,
}: {
  icon: IconType;
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="lp-card group h-full flex flex-col gap-6 rounded-3xl border border-ui-border bg-ui-surface p-6 sm:p-7">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg border border-ui-border bg-ui-surface-inset inline-flex items-center justify-center text-ui-text">
              <Icon className="w-4 h-4" />
            </span>
            <h3 className="text-base font-semibold tracking-tight text-ui-text">{title}</h3>
          </div>
          <p className="mt-3 text-sm text-ui-text-muted leading-relaxed">{body}</p>
        </div>
        <div className="mt-auto">{children}</div>
      </div>
    </Reveal>
  );
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="w-full h-1.5 rounded-full bg-ui-surface-overlay/60 overflow-hidden">
      <div className="h-full rounded-full bg-ui-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}

function StreakVisual() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-ui-text">
            <FaFireAlt className="w-6 h-6" />
            <span className="text-6xl font-bold tracking-[-0.04em] leading-none tabular-nums">28</span>
          </div>
          <div className="mt-2 text-sm text-ui-text-muted">day streak</div>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <div className="text-xl font-semibold text-ui-text tabular-nums">41</div>
            <div className="text-xs text-ui-text-muted">Longest</div>
          </div>
          <div>
            <div className="text-xl font-semibold text-ui-text tabular-nums">92%</div>
            <div className="text-xs text-ui-text-muted">This year</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEK.map((day, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-medium text-ui-text-muted">{day}</span>
            <span
              className={`w-full aspect-square max-w-10 rounded-full inline-flex items-center justify-center ${
                i < 4
                  ? "bg-ui-accent text-ui-accent-contrast"
                  : i === 4
                    ? "border-2 border-ui-accent text-ui-text"
                    : "border border-dashed border-ui-border-bold"
              }`}
            >
              {i < 4 && <FiCheck className="w-3.5 h-3.5" strokeWidth={3} />}
              {i === 4 && <span className="w-1.5 h-1.5 rounded-full bg-ui-accent" />}
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-ui-border-subtle bg-ui-surface-inset p-3 sm:p-4">
        <div
          className="grid grid-rows-7 grid-flow-col gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${HEAT_WEEKS}, minmax(0, 1fr))` }}
        >
          {HEAT_CELLS.map((level, i) => (
            <span
              key={i}
              className={`aspect-square rounded-[3px] transition-[background-color,scale] duration-200 ease-out hover:scale-125 ${HEAT_LEVEL[level]}`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-ui-text-muted">
          <span>Less</span>
          {HEAT_LEVEL.map((cls) => (
            <span key={cls} className={`w-2.5 h-2.5 rounded-[3px] ${cls}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function XpVisual() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold tracking-tight text-ui-text">Level 14</span>
        <span className="text-xs text-ui-text-muted">Commander</span>
      </div>
      <Bar pct={62} />
      <div className="flex flex-col gap-1.5 pt-1">
        {[
          ["Deep Work", "+40 XP"],
          ["Task done", "+15 XP"],
        ].map(([label, xp]) => (
          <div key={label} className="flex items-center justify-between text-xs">
            <span className="text-ui-text-secondary">{label}</span>
            <span className="font-semibold text-ui-text tabular-nums">{xp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PetVisual() {
  const pets = [
    { id: "fox", name: "Fox", stage: "baby" as const },
    { id: "owl", name: "Owl", stage: "companion" as const },
    { id: "dragon", name: "Dragon", stage: "awakened" as const },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {pets.map((pet, i) => (
        <div
          key={pet.id}
          className="flex flex-col items-center gap-1 rounded-2xl border border-ui-border-subtle bg-ui-surface-inset pt-2.5 pb-2"
        >
          <span
            className="block transition-[translate] duration-200 ease-out group-hover:-translate-y-1.5"
            style={{ transitionDelay: `${i * 50}ms` }}
          >
            <PixelPetSvg speciesId={pet.id} stage={pet.stage} size={52} animated={false} />
          </span>
          <span className="text-[11px] font-medium text-ui-text-secondary">{pet.name}</span>
        </div>
      ))}
    </div>
  );
}

function FocusVisual() {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-28 shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--ui-surface-overlay)" strokeOpacity={0.7} strokeWidth="5" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="var(--ui-accent)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            className="lp-ring"
            style={{
              ["--lp-off" as string]: `${c * 0.32}`,
              ["--lp-off-hover" as string]: `${c * 0.08}`,
            }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xl font-semibold text-ui-text tabular-nums">
          25:00
        </span>
      </div>
      <div className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-ui-text">Session 3</span>
        <span className="text-ui-text-muted">1h 40m today</span>
      </div>
    </div>
  );
}

function TasksVisual() {
  const tasks = [
    { label: "Ship landing page", done: true },
    { label: "Plan next week", done: false },
  ];
  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <div key={task.label} className="flex items-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface-inset px-3 py-2">
          <span
            className={`w-4 h-4 rounded-md inline-flex items-center justify-center shrink-0 transition-colors duration-200 ease-out ${
              task.done
                ? "bg-ui-accent text-ui-accent-contrast"
                : "border border-ui-border-bold text-ui-accent-contrast group-hover:bg-ui-accent group-hover:border-transparent"
            }`}
          >
            <FiCheck
              className={`w-2.5 h-2.5 transition-opacity duration-200 ${task.done ? "" : "opacity-0 group-hover:opacity-100"}`}
              strokeWidth={3.5}
            />
          </span>
          <span
            className={`text-xs font-medium truncate ${
              task.done ? "text-ui-text-muted line-through" : "text-ui-text"
            }`}
          >
            {task.label}
          </span>
        </div>
      ))}
      <div className="flex items-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface-inset px-3 py-2">
        <FiBookOpen className="w-3.5 h-3.5 text-ui-text-muted shrink-0" />
        <span className="text-xs text-ui-text-secondary truncate">Sleep beats one more hour of work</span>
      </div>
    </div>
  );
}

export default function FeatureBento() {
  return (
    <section className="relative w-full border-t border-ui-border-subtle py-20 sm:py-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <SectionHeading
          eyebrow="Everything in one place"
          title="Built for showing up."
          description="Streaks, levels, a pet, focus sessions and your notes. Small rewards for every day you keep going."
        />
        <div className="mt-14 sm:mt-16 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(17rem,auto)]">
          <Tile
            icon={FiGrid}
            title="Streaks & heatmap"
            body="Every day you show up, filled in. Miss one and you will feel it."
            className="md:col-span-2 lg:row-span-2"
          >
            <StreakVisual />
          </Tile>
          <Tile icon={FiAward} title="XP & levels" body="Earn XP for every habit and task." delay={0.06}>
            <XpVisual />
          </Tile>
          <Tile icon={FiHeart} title="Pets" body="A companion that grows with your streak." delay={0.12}>
            <PetVisual />
          </Tile>
          <Tile icon={FiClock} title="Focus timer" body="Pomodoro sessions with history." delay={0.06}>
            <FocusVisual />
          </Tile>
          <Tile icon={FiCheck} title="Tasks & learnings" body="Plan the day. Keep what you learn." delay={0.12}>
            <TasksVisual />
          </Tile>
        </div>
      </div>
    </section>
  );
}

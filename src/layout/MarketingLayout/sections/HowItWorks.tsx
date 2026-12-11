import type { ReactNode } from "react";
import { FiCheck, FiPlus } from "react-icons/fi";
import { FaFireAlt } from "react-icons/fa";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

function PickVisual() {
  const chips = ["Read", "Run", "Meditate", "Deep Work", "Journal", "Stretch"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((chip, i) => (
        <span
          key={chip}
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors duration-200 ease-out ${
            i < 3
              ? "bg-ui-accent text-ui-accent-contrast border-transparent"
              : i === 3
                ? "border-ui-border text-ui-text-secondary bg-ui-surface group-hover:bg-ui-accent group-hover:text-ui-accent-contrast group-hover:border-transparent"
                : "border-ui-border text-ui-text-secondary bg-ui-surface"
          }`}
        >
          {chip}
        </span>
      ))}
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border border-dashed border-ui-border-bold text-ui-text-muted">
        <FiPlus className="w-3 h-3" />
        Your own
      </span>
    </div>
  );
}

function LogVisual() {
  const rows = [
    { name: "Morning run", meta: "5 / 5 km", done: true },
    { name: "Read 20 pages", meta: "12 / 20", done: false },
  ];
  return (
    <div className="w-full flex flex-col gap-2">
      {rows.map((row) => (
        <div
          key={row.name}
          className="flex items-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface px-3 py-2"
        >
          <span
            className={`w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 transition-colors duration-200 ease-out ${
              row.done
                ? "bg-ui-accent text-ui-accent-contrast"
                : "border border-ui-border-bold text-ui-accent-contrast group-hover:bg-ui-accent group-hover:border-transparent"
            }`}
          >
            <FiCheck
              className={`w-2.5 h-2.5 transition-opacity duration-200 ${row.done ? "" : "opacity-0 group-hover:opacity-100"}`}
              strokeWidth={3.5}
            />
          </span>
          <span className="text-xs font-medium text-ui-text truncate">{row.name}</span>
          <span className="ml-auto text-[11px] text-ui-text-muted tabular-nums">{row.meta}</span>
        </div>
      ))}
    </div>
  );
}

function ShareVisual() {
  const people = [
    { name: "maya_reads", streak: 41 },
    { name: "kai_focus", streak: 17 },
  ];
  return (
    <div className="w-full flex flex-col gap-2">
      {people.map((p) => (
        <div
          key={p.name}
          className="flex items-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface px-3 py-1.5"
        >
          <UserAvatar username={p.name} size={24} className="rounded-full transition-[scale] duration-200 ease-out group-hover:scale-110" />
          <span className="text-xs font-medium text-ui-text truncate">{p.name}</span>
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ui-text tabular-nums">
            <FaFireAlt className="w-3 h-3" />
            {p.streak}d
          </span>
        </div>
      ))}
    </div>
  );
}

const STEPS: { title: string; body: string; visual: ReactNode }[] = [
  {
    title: "Pick habits",
    body: "Start from 15 starter habits or create your own.",
    visual: <PickVisual />,
  },
  {
    title: "Log daily",
    body: "On your iPhone, Apple Watch or the web.",
    visual: <LogVisual />,
  },
  {
    title: "Share progress",
    body: "Friends see real streaks, not selfies.",
    visual: <ShareVisual />,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative w-full scroll-mt-8 border-t border-ui-border-subtle py-20 sm:py-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <SectionHeading eyebrow="How it works" title="Three steps. Every day." />
        <div className="mt-14 sm:mt-16 grid gap-4 sm:gap-5 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08} className="h-full">
              <div className="lp-card group h-full flex flex-col rounded-3xl border border-ui-border bg-ui-surface p-2">
                <div className="h-36 flex items-center rounded-[1.25rem] border border-ui-border-subtle bg-ui-surface-inset px-5">
                  {step.visual}
                </div>
                <div className="px-4 pt-5 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full border border-ui-border-bold inline-flex items-center justify-center text-xs font-semibold text-ui-text tabular-nums">
                      {i + 1}
                    </span>
                    <h3 className="text-lg font-semibold tracking-tight text-ui-text">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-ui-text-muted leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

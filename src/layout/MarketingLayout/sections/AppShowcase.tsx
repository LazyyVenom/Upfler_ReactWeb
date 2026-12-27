import { FaApple, FaFireAlt } from "react-icons/fa";
import {
  FiBarChart2,
  FiBookOpen,
  FiCheck,
  FiDroplet,
  FiHome,
  FiPlus,
  FiTarget,
  FiUser,
  FiZap,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { APP_STORE_URL } from "@/shared/seo/site";
import Reveal from "./Reveal";

const HABITS: { name: string; meta: string; pct: number; Icon: IconType }[] = [
  { name: "Morning run", meta: "5 / 5 km", pct: 100, Icon: FiZap },
  { name: "Deep work", meta: "2 / 3 h", pct: 66, Icon: FiTarget },
  { name: "Read", meta: "20 / 20 pages", pct: 100, Icon: FiBookOpen },
  { name: "Water", meta: "5 / 8 glasses", pct: 62, Icon: FiDroplet },
];

function Ring({ pct, size = 26 }: { pct: number; size?: number }) {
  const r = 10;
  const c = 2 * Math.PI * r;
  if (pct >= 100) {
    return (
      <span
        style={{ width: size, height: size }}
        className="rounded-full bg-ui-accent text-ui-accent-contrast inline-flex items-center justify-center shrink-0"
      >
        <FiCheck className="w-3 h-3" strokeWidth={3.5} />
      </span>
    );
  }
  return (
    <svg viewBox="0 0 26 26" width={size} height={size} className="-rotate-90 shrink-0" aria-hidden="true">
      <circle cx="13" cy="13" r={r} fill="none" stroke="var(--ui-surface-overlay)" strokeWidth="3" />
      <circle
        cx="13"
        cy="13"
        r={r}
        fill="none"
        stroke="var(--ui-accent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct / 100)}
      />
    </svg>
  );
}

function PhoneMock() {
  return (
    <div className="relative w-[252px] sm:w-[288px] rounded-[2.9rem] border border-ui-border-bold bg-ui-surface-raised p-[9px] shadow-[0_40px_80px_-32px_rgb(0_0_0/0.55)]">
      <div className="relative h-[520px] sm:h-[590px] rounded-[2.4rem] border border-ui-border bg-ui-base overflow-hidden text-ui-text">
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[86px] h-[25px] rounded-full bg-ui-text dark:bg-ui-surface-overlay" />
        <div className="flex items-center justify-between px-7 pt-3.5 text-[11px] font-semibold tabular-nums">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="w-4 h-2 rounded-[3px] border border-ui-text/70 p-[1px]">
              <span className="block w-2/3 h-full rounded-[1px] bg-ui-text" />
            </span>
          </span>
        </div>

        <div className="px-4 pt-7">
          <div className="text-[11px] font-medium text-ui-text-muted">Thursday, Dec 4</div>
          <div className="mt-0.5 flex items-center justify-between">
            <span className="text-[26px] font-bold tracking-tight">Today</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-ui-border bg-ui-surface px-2 py-0.5 text-[11px] font-semibold tabular-nums">
              <FaFireAlt className="w-2.5 h-2.5" />
              28
            </span>
          </div>

          <div className="mt-3 rounded-2xl border border-ui-border bg-ui-surface px-3.5 py-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium">2 of 4 done</span>
              <span className="text-ui-text-muted tabular-nums">+120 XP</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-ui-surface-overlay/60 overflow-hidden">
              <div className="h-full w-[46%] rounded-full bg-ui-accent" />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {HABITS.map(({ name, meta, pct, Icon }) => (
              <div
                key={name}
                className="flex items-center gap-3 rounded-2xl border border-ui-border bg-ui-surface px-3 py-2.5 transition-colors duration-200 ease-out hover:border-ui-border-bold"
              >
                <span className="w-7 h-7 rounded-lg bg-ui-surface-inset border border-ui-border-subtle inline-flex items-center justify-center text-ui-text-secondary shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold truncate">{name}</div>
                  <div className="text-[10px] text-ui-text-muted truncate">{meta}</div>
                </div>
                <Ring pct={pct} />
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0 border-t border-ui-border bg-ui-surface/90 backdrop-blur px-6 pt-2.5 pb-5 flex items-center justify-between text-ui-text-muted">
          <FiHome className="w-[18px] h-[18px] text-ui-text" />
          <FiBarChart2 className="w-[18px] h-[18px]" />
          <span className="w-8 h-8 rounded-full bg-ui-accent text-ui-accent-contrast inline-flex items-center justify-center">
            <FiPlus className="w-4 h-4" />
          </span>
          <FiBookOpen className="w-[18px] h-[18px]" />
          <FiUser className="w-[18px] h-[18px]" />
        </div>
      </div>
    </div>
  );
}

function WatchMock() {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <div className="dark relative text-ui-text">
      <div className="absolute -right-[7px] top-[46px] w-[9px] h-[34px] rounded-r-[5px] border border-ui-border-bold bg-ui-surface-overlay" />
      <div className="absolute -right-[4px] top-[92px] w-[6px] h-[44px] rounded-r-[4px] border border-ui-border-bold bg-ui-surface-raised" />
      <div className="relative w-[172px] sm:w-[188px] rounded-[2.6rem] border border-ui-border-bold bg-ui-surface-raised p-[9px] shadow-[0_40px_80px_-32px_rgb(0_0_0/0.6)]">
        <div className="h-[200px] sm:h-[216px] rounded-[2.1rem] bg-ui-base border border-ui-border flex flex-col items-center px-4 pt-3.5 pb-4">
          <div className="w-full flex items-center justify-between text-[10px] font-semibold tabular-nums">
            <span className="text-ui-text-muted">Streak</span>
            <span>9:41</span>
          </div>
          <div className="relative mt-2.5 w-[104px] h-[104px] sm:w-[112px] sm:h-[112px]">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={r} fill="none" stroke="var(--ui-surface-overlay)" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke="var(--ui-accent)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * 0.3}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <FaFireAlt className="w-3.5 h-3.5" />
              <span className="text-[28px] font-bold leading-none tracking-tight tabular-nums mt-0.5">28</span>
              <span className="text-[9px] text-ui-text-muted mt-0.5">days</span>
            </div>
          </div>
          <div className="mt-auto w-full rounded-full bg-ui-accent text-ui-accent-contrast text-[11px] font-semibold py-1.5 text-center">
            Log Deep work
          </div>
        </div>
      </div>
    </div>
  );
}

const POINTS = ["Streak complications", "Syncs with the web app"];

export default function AppShowcase() {
  return (
    <section className="relative w-full border-t border-ui-border-subtle py-20 sm:py-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 grid gap-16 lg:gap-12 lg:grid-cols-2 items-center">
        <Reveal className="order-2 lg:order-1 flex justify-center">
          <div className="relative pr-20 sm:pr-28 pb-6">
            <PhoneMock />
            <div className="absolute right-0 bottom-0">
              <WatchMock />
            </div>
          </div>
        </Reveal>

        <Reveal className="order-1 lg:order-2 flex flex-col items-start gap-5 lg:pl-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] leading-[1.05] text-ui-text text-balance">
            On your iPhone and on your wrist.
          </h2>
          <p className="text-base sm:text-lg text-ui-text-muted leading-relaxed max-w-md">
            Log a habit from your watch face in one tap. Your streak follows you everywhere.
          </p>
          <ul className="mt-1 flex flex-col gap-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm text-ui-text-secondary">
                <span className="w-5 h-5 rounded-full border border-ui-border-bold inline-flex items-center justify-center text-ui-text shrink-0">
                  <FiCheck className="w-3 h-3" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="lp-btn mt-3 inline-flex items-center justify-center gap-2 min-h-12 w-full sm:w-auto rounded-2xl bg-ui-accent px-6 py-3 text-[15px] font-semibold text-ui-accent-contrast"
          >
            <FaApple className="w-4 h-4" aria-hidden="true" />
            <span>Download on the App Store</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

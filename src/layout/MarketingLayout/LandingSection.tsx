import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { m, useReducedMotion } from "motion/react";
import { FiArrowRight, FiGlobe, FiSmartphone, FiWatch } from "react-icons/fi";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import HeroBackground from "./components/HeroBackground";
import HeroOverlappingGraphs from "./components/HeroOverlappingGraphs";
import HeroAvatarOrbit from "./components/HeroAvatarOrbit";

const PLATFORMS = [
  { label: "iPhone", Icon: FiSmartphone },
  { label: "Apple Watch", Icon: FiWatch },
  { label: "Web", Icon: FiGlobe },
];

export default function LandingSection() {
  const theme = useThemeStore((s) => s.theme);
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1280px)");
  const reduce = useReducedMotion();
  const [claimUsername, setClaimUsername] = useState("");

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = claimUsername.trim().replace(/^u\//i, "").replace(/^@/, "");
    if (clean) {
      navigate(`/signup?username=${encodeURIComponent(clean)}`);
    } else {
      navigate("/signup");
    }
  };

  return (
    <section className="relative w-full min-h-[min(100svh,72rem)] flex items-center justify-center overflow-hidden pt-28 pb-20 sm:pt-32 sm:pb-24">
      <HeroBackground />

      {isWide && (
        <m.div
          initial={reduce ? false : { opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-1/2 -translate-y-1/2 mt-8 left-[max(1.5rem,calc(50%-50rem))] z-10 scale-[0.84] min-[1400px]:scale-[0.94] 2xl:scale-100 origin-left"
        >
          <HeroOverlappingGraphs />
        </m.div>
      )}

      <div className="relative z-20 flex flex-col items-center text-center px-6 w-full max-w-[34rem]">
        <m.div
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-[1.6rem] border border-ui-border bg-ui-surface p-2 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.35)]"
        >
          <img
            src={theme === "dark" ? upflerIconLight : upflerIconDark}
            alt="UpFler logo"
            className="w-full h-full object-contain"
          />
        </m.div>

        <m.h1
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 text-[2.75rem] sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.045em] leading-[0.95] text-ui-text"
        >
          Only progress.
        </m.h1>

        <m.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 text-base sm:text-lg text-ui-text-muted max-w-[26rem] leading-relaxed text-balance"
        >
          Build daily habits, keep streaks and grow with friends. No brainrot,
          no doomscrolling.
        </m.p>

        <m.form
          onSubmit={handleClaim}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm mt-9"
        >
          <div className="flex items-center rounded-2xl bg-ui-surface border border-ui-border p-1.5 shadow-[0_16px_40px_-20px_rgb(0_0_0/0.4)] transition-colors focus-within:border-ui-border-bold">
            <span className="pl-3.5 pr-0.5 text-base font-semibold text-ui-text-muted select-none font-mono">
              u/
            </span>
            <input
              type="text"
              value={claimUsername}
              onChange={(e) =>
                setClaimUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                )
              }
              placeholder="username"
              aria-label="Username"
              maxLength={25}
              className="w-full min-w-0 bg-transparent px-1.5 py-2 text-sm sm:text-base font-medium text-ui-text placeholder:text-ui-text-faded outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-ui-accent px-4 py-2.5 text-sm font-semibold text-ui-accent-contrast hover:bg-ui-accent-hover active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <span>Join</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </m.form>

        <m.ul
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-ui-text-muted"
        >
          {PLATFORMS.map(({ label, Icon }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              {label}
            </li>
          ))}
        </m.ul>
      </div>

      {isWide && (
        <m.div
          initial={reduce ? false : { opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-0 top-1/2 -translate-y-1/2 mt-8 z-10 scale-[0.84] min-[1400px]:scale-[0.94] 2xl:scale-100 origin-right"
        >
          <HeroAvatarOrbit />
        </m.div>
      )}
    </section>
  );
}

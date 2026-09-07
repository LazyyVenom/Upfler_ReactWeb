import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LazyMotion, domAnimation, m } from "motion/react";
import { FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import HeroOverlappingGraphs from "./components/HeroOverlappingGraphs";
import HeroAvatarOrbit from "./components/HeroAvatarOrbit";

export default function LandingSection() {
  const theme = useThemeStore((s) => s.theme);
  const navigate = useNavigate();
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
    <LazyMotion features={domAnimation}>
      <div className="w-full relative min-h-[calc(100vh-140px)] flex flex-col justify-center items-center overflow-hidden py-6 sm:py-8">
        {/* ─── Left Side: Overlapping Graphs (Flush Touching Left Edge) ─── */}
        <m.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 z-10 lg:scale-95 xl:scale-105 2xl:scale-115 origin-left"
        >
          <HeroOverlappingGraphs />
        </m.div>

        {/* ─── Center Hero: Prominent & Cleanly Centered ─── */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-xl mx-auto relative z-20">
          {/* Centered Logo */}
          <m.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative mb-4"
          >
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden transition-transform hover:scale-105 duration-300 border border-ui-border-subtle bg-ui-surface p-2 shadow-xs">
              <img
                src={theme === "dark" ? upflerIconLight : upflerIconDark}
                alt="UpFler Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </m.div>

          {/* Main Title */}
          <m.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ui-text"
          >
            UpFler
          </m.h1>

          {/* Tagline / Value proposition */}
          <m.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-sm sm:text-base text-ui-text-secondary mt-3 max-w-md leading-relaxed"
          >
            A place for people to grow, build daily habits, and support each
            other. No brainrot, no doomscrolling, only progress.
          </m.p>

          {/* Enterable Username Form: u/{username} leading to signup */}
          <m.form
            onSubmit={handleClaim}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="w-full max-w-sm mt-8"
          >
            <div className="flex items-center rounded-2xl bg-ui-surface border border-ui-border p-1.5 shadow-sm transition-all focus-within:border-ui-border-bold focus-within:shadow-md">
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
                maxLength={24}
                className="w-full bg-transparent px-1.5 py-2 text-sm sm:text-base font-medium text-ui-text placeholder:text-ui-text-faded outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-ui-bold px-4 py-2.5 text-sm font-semibold text-ui-text-inverse hover:opacity-90 active:scale-95 transition-all shrink-0 cursor-pointer shadow-xs"
              >
                <span>Join</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </m.form>
        </div>

        {/* ─── Right Side: Semicircle Avatar Orbit (Diameter Connected to Right Edge) ─── */}
        <m.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 z-10 lg:scale-95 xl:scale-100 origin-right"
        >
          <HeroAvatarOrbit />
        </m.div>

        {/* ─── Mobile / Tablet View (< lg): Stacked below CTAs ─── */}
        <div className="flex lg:hidden flex-col items-center justify-center gap-10 mt-12 w-full max-w-2xl mx-auto px-4 overflow-hidden">
          <div className="w-full max-w-[480px]">
            <HeroOverlappingGraphs />
          </div>
          <div className="w-full flex justify-center overflow-hidden scale-80 sm:scale-90 origin-center -my-8">
            <HeroAvatarOrbit />
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}

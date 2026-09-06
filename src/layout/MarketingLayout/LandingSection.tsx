import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m } from "motion/react";
import { FaFireAlt } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import HeroOverlappingGraphs from "./components/HeroOverlappingGraphs";
import HeroAvatarOrbit from "./components/HeroAvatarOrbit";

export default function LandingSection() {
  const theme = useThemeStore((s) => s.theme);

  return (
    <LazyMotion features={domAnimation}>
      <div className="w-full relative min-h-[calc(100vh-140px)] flex flex-col justify-center items-center overflow-hidden py-6 sm:py-8">
        {/* ─── Left Side: Overlapping Graphs (Flush Touching Left Edge) ─── */}
        <m.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 z-10 lg:scale-90 xl:scale-100 origin-left"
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

          {/* Main Call To Action */}
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="flex flex-col items-center gap-3 w-full max-w-md mt-8"
          >
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full justify-center">
              <Link
                to="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-ui-bold text-ui-text-inverse font-semibold text-sm hover:opacity-90 transition-all active:scale-95 group shadow-xs"
              >
                <span>Join Our Community</span>
                <FaFireAlt className="w-3.5 h-3.5 text-ui-accent group-hover:scale-110 transition-transform" />
              </Link>

              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl border border-ui-border text-ui-text font-semibold text-sm hover:bg-ui-hover transition-all active:scale-95"
              >
                <span>Log In</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                to="/home"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl bg-ui-hover text-ui-text font-semibold text-sm hover:bg-ui-active/70 transition-all active:scale-95"
              >
                <span>Open Feed</span>
              </Link>
            </div>
          </m.div>
        </div>

        {/* ─── Right Side: Semicircle Avatar Orbit (Diameter Connected to Right Edge) ─── */}
        <m.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 z-10 lg:scale-90 xl:scale-100 origin-right"
        >
          <HeroAvatarOrbit />
        </m.div>

        {/* ─── Mobile / Tablet View (< lg): Stacked below CTAs ─── */}
        <div className="flex lg:hidden flex-col sm:flex-row items-center justify-center gap-10 mt-12 w-full max-w-2xl mx-auto px-4">
          <div className="w-full max-w-[380px]">
            <HeroOverlappingGraphs />
          </div>
          <div className="w-full max-w-[360px] flex justify-center overflow-hidden">
            <HeroAvatarOrbit />
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}

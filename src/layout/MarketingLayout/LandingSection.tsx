import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, m } from "motion/react";
import { FaFireAlt } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";

export default function LandingSection() {
  const theme = useThemeStore((s) => s.theme);

  return (
    <LazyMotion features={domAnimation}>
      <div className="flex flex-col items-center justify-center text-center px-4 py-8 sm:py-12 max-w-3xl mx-auto">
        {/* Centered Logo */}
        <m.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mb-4"
        >
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden transition-transform hover:scale-105 duration-300">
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
          className="text-3xl sm:text-4xl font-bold tracking-tight text-ui-text"
        >
          UpFler
        </m.h1>

        {/* Tagline / Value proposition */}
        <m.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="text-base sm:text-lg text-ui-text-secondary mt-2.5 max-w-xl leading-relaxed"
        >
          A place for people to grow, build daily habits, and support each
          other. No brainrot, no doomscrolling, only progress.
        </m.p>

        {/* Main Call To Action */}
        <m.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-col items-center gap-3 w-full max-w-xl mt-10"
        >
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
            <Link
              to="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-ui-bold text-ui-text-inverse font-semibold text-base hover:opacity-90 transition-all active:scale-95 group"
            >
              <span>Join Our Community</span>
              <FaFireAlt className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl border border-ui-border text-ui-text font-semibold text-base hover:bg-ui-hover transition-all active:scale-95"
            >
              <span>Log In</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/social"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-ui-hover text-ui-text font-semibold text-base hover:bg-ui-active/70 transition-all active:scale-95"
            >
              <span>Open Feed</span>
            </Link>
          </div>
        </m.div>
      </div>
    </LazyMotion>
  );
}

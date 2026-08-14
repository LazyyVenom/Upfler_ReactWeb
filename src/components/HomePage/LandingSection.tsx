import { motion } from "motion/react";
import { FaFireAlt, FaWrench, FaBolt } from "react-icons/fa";
import { PiBookmarkSimpleFill } from "react-icons/pi";
import { FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "../../store/themeStore";
import upflerIconDark from "../../assets/icons/upfler-icon.svg";
import upflerIconLight from "../../assets/icons/upfler-icon-light.svg";
import type { ReactElement } from "react";

interface FeaturePillProps {
  title: string;
  icon: ReactElement;
}

function FeaturePill({ title, icon }: FeaturePillProps) {
  return (
    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 shadow-sm transition-transform hover:scale-105">
      <span className="text-zinc-900 dark:text-zinc-100">{icon}</span>
      <span>{title}</span>
    </div>
  );
}

export default function LandingSection() {
  const { theme } = useThemeStore();

  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-8 sm:py-12 max-w-3xl mx-auto">
      {/* Centered Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative mb-4"
      >
        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden shadow-2xl transition-transform hover:scale-105 duration-300">
          <img
            src={theme === "dark" ? upflerIconLight : upflerIconDark}
            alt="UpFler Logo"
            className="w-full h-full object-contain"
          />
        </div>
      </motion.div>

      {/* Main Title */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50"
      >
        UpFler
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="text-lg sm:text-2xl font-semibold text-zinc-800 dark:text-zinc-200 mt-2"
      >
        Productive Social Media
      </motion.p>

      {/* Tagline / Value proposition */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-3 max-w-xl leading-relaxed"
      >
        A place for people to grow, build daily habits, and support each other.
        No brainrot, no doomscrolling, only progress.
      </motion.p>

      {/* 4 Feature Pills */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 my-8"
      >
        <FeaturePill title="Simple" icon={<PiBookmarkSimpleFill className="w-3.5 h-3.5" />} />
        <FeaturePill title="Effective" icon={<FaWrench className="w-3.5 h-3.5" />} />
        <FeaturePill title="Motivating" icon={<FaFireAlt className="w-3.5 h-3.5" />} />
        <FeaturePill title="Quick" icon={<FaBolt className="w-3.5 h-3.5" />} />
      </motion.div>

      {/* Main Call To Action */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col items-center gap-3 w-full max-w-md"
      >
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
          <a
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-zinc-950 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-950 font-semibold text-base shadow-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95 group"
          >
            <span>Join Our Community</span>
            <FaFireAlt className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </a>

          <a
            href="/social"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold text-base hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all active:scale-95"
          >
            <span>Open Feed</span>
            <FiArrowRight className="w-4 h-4" />
          </a>
        </div>

        <a
          href="/login"
          className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors pt-1"
        >
          <span>Already have an account? Sign in</span>
          <FiArrowRight className="w-3 h-3" />
        </a>
      </motion.div>
    </div>
  );
}

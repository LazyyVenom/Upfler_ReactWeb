import { FiSun, FiMoon, FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "../../store/themeStore";
import upflerIconDark from "../../assets/icons/upfler-icon.svg";
import upflerIconLight from "../../assets/icons/upfler-icon-light.svg";

export default function LandingNavBar() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="w-full fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm transition-colors duration-200">
          {/* Brand Logo */}
          <a
            href="/"
            className="flex items-center gap-2.5 text-zinc-950 dark:text-zinc-50 font-bold tracking-tight text-lg"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center shadow-xs">
              <img
                src={theme === "dark" ? upflerIconLight : upflerIconDark}
                alt="UpFler Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <span>UpFler</span>
          </a>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Feed Link */}
            <a
              href="/social"
              className="text-xs sm:text-sm font-medium px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
            >
              Feed
            </a>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 cursor-pointer"
            >
              {theme === "dark" ? (
                <FiSun className="w-4 h-4" />
              ) : (
                <FiMoon className="w-4 h-4" />
              )}
            </button>

            {/* Sign In Link */}
            <a
              href="/login"
              className="text-xs sm:text-sm font-medium px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
            >
              Sign In
            </a>

            {/* Join CTA */}
            <a
              href="/signup"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-zinc-950 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-sm active:scale-95"
            >
              <span>Join</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

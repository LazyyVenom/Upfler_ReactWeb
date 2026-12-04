import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useThemeStore } from "@/shared/store/themeStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";

export default function LandingNavBar() {
  const theme = useThemeStore((s) => s.theme);
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return (
    <header className="w-full fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-2xl bg-ui-surface border border-ui-border transition-colors duration-200">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-ui-text font-bold tracking-tight text-lg"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center shadow-xs">
              <img
                src={theme === "dark" ? upflerIconLight : upflerIconDark}
                alt="UpFler Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <span>UpFler</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              to="/blogs"
              className="hidden sm:inline whitespace-nowrap text-xs sm:text-sm font-medium px-2 sm:px-3 py-1.5 text-ui-text-secondary hover:text-ui-text transition-colors"
            >
              Blogs
            </Link>

            {isAuthenticated ? (
              <Link
                to="/home"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-all shadow-sm active:scale-95"
              >
                <span>Open app</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="whitespace-nowrap text-xs sm:text-sm font-medium px-2 sm:px-3 py-1.5 text-ui-text-secondary hover:text-ui-text transition-colors"
                >
                  Log In
                </Link>

                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-all shadow-sm active:scale-95"
                >
                  <span>Join</span>
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

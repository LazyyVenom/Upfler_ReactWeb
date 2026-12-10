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
    <header className="w-full fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between pl-3 pr-1.5 sm:px-4 py-1 sm:py-1.5 rounded-2xl bg-ui-surface border border-ui-border transition-colors duration-200">
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-2.5 h-11 text-ui-text font-bold tracking-tight text-lg"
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

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <ThemeToggle className="w-11 h-11 inline-flex items-center justify-center" />

            <Link
              to="/blogs"
              className="lp-link hidden sm:inline-flex items-center h-11 whitespace-nowrap text-sm font-medium px-3 text-ui-text-secondary"
            >
              Blogs
            </Link>

            {isAuthenticated ? (
              <Link
                to="/home"
                className="lp-btn inline-flex items-center gap-1.5 h-11 whitespace-nowrap text-sm font-semibold px-4 rounded-xl bg-ui-bold text-ui-text-inverse shadow-sm"
              >
                <span>Open app</span>
                <FiArrowRight className="lp-arrow w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="lp-link inline-flex items-center h-11 whitespace-nowrap text-sm font-semibold px-3 sm:font-medium text-ui-text sm:text-ui-text-secondary"
                >
                  Log In
                </Link>

                <Link
                  to="/signup"
                  className="lp-btn hidden sm:inline-flex items-center gap-1.5 h-11 whitespace-nowrap text-sm font-semibold px-4 rounded-xl bg-ui-bold text-ui-text-inverse shadow-sm"
                >
                  <span>Join</span>
                  <FiArrowRight className="lp-arrow w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

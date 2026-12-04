import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import Reveal from "./Reveal";

export default function FinalCta() {
  const theme = useThemeStore((s) => s.theme);
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return (
    <section className="relative w-full border-t border-ui-border-subtle py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-ui-border bg-ui-surface px-6 py-16 sm:py-24 flex flex-col items-center text-center">
            <svg className="absolute inset-0 w-full h-full text-ui-text pointer-events-none" aria-hidden="true">
              <defs>
                <pattern id="cta-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.07" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#cta-grid)" />
            </svg>
            <img
              src={theme === "dark" ? upflerIconLight : upflerIconDark}
              alt=""
              className="relative w-14 h-14 rounded-2xl border border-ui-border bg-ui-surface p-1.5"
            />
            <h2 className="relative mt-8 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.045em] leading-[1] text-ui-text text-balance">
              Start your streak today.
            </h2>
            <p className="relative mt-5 text-base sm:text-lg text-ui-text-muted">
              Free to join. No ads, ever.
            </p>
            <Link
              to={isAuthenticated ? "/home" : "/signup"}
              className="relative mt-9 inline-flex items-center gap-2 rounded-2xl bg-ui-accent px-6 py-3.5 text-sm sm:text-base font-semibold text-ui-accent-contrast hover:bg-ui-accent-hover active:scale-[0.98] transition-all"
            >
              <span>{isAuthenticated ? "Open app" : "Join free"}</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

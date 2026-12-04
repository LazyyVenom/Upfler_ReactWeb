import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import LandingNavBar from "@/layout/MarketingLayout/LandingNavBar";
import LandingSection from "@/layout/MarketingLayout/LandingSection";
import HowItWorks from "@/layout/MarketingLayout/sections/HowItWorks";
import FeatureBento from "@/layout/MarketingLayout/sections/FeatureBento";
import AppShowcase from "@/layout/MarketingLayout/sections/AppShowcase";
import FinalCta from "@/layout/MarketingLayout/sections/FinalCta";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, HOME_JSON_LD } from "@/shared/seo/site";

const FOOTER_LINKS = [
  { to: "/habits", label: "Habits" },
  { to: "/blogs", label: "Blogs" },
  { to: "/login", label: "Log In" },
  { to: "/signup", label: "Get Started" },
];

export function HomePage() {
  usePageMeta({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    jsonLd: HOME_JSON_LD,
  });

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>(".lp-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => root.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div ref={rootRef} className="landing-mono min-h-screen w-full flex flex-col relative overflow-x-clip bg-ui-base text-ui-text transition-colors duration-200">
          <LandingNavBar />

          <main className="flex-1 w-full flex flex-col relative z-10">
            <LandingSection />
            <HowItWorks />
            <FeatureBento />
            <AppShowcase />
            <FinalCta />
          </main>

          <footer className="w-full py-8 text-sm text-ui-text-muted border-t border-ui-border-subtle relative z-10">
            <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span>© {new Date().getFullYear()} UpFler.</span>
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                {FOOTER_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="lp-link inline-flex items-center h-11 px-2"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

export default HomePage;

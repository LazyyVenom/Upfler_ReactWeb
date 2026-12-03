import { Link } from "react-router-dom";
import LandingNavBar from "@/layout/MarketingLayout/LandingNavBar";
import LandingSection from "@/layout/MarketingLayout/LandingSection";
import HeroBackground from "@/layout/MarketingLayout/components/HeroBackground";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, HOME_JSON_LD } from "@/shared/seo/site";

export function HomePage() {
  usePageMeta({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    jsonLd: HOME_JSON_LD,
  });

  return (
    <div className="min-h-screen w-full flex flex-col justify-between items-center relative overflow-hidden bg-ui-base text-ui-text transition-colors duration-200">
      <HeroBackground />

      <LandingNavBar />

      <main className="flex-1 flex items-center justify-center w-full pt-20 pb-10 relative z-10">
        <LandingSection />
      </main>

      <footer className="w-full py-4 text-center text-xs text-ui-text-faded border-t border-ui-border-subtle relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} UpFler.</span>
          <div className="flex items-center gap-4">
            <Link
              to="/habits"
              className="hover:text-ui-text-secondary transition-colors"
            >
              Habits
            </Link>
            <Link
              to="/blogs"
              className="hover:text-ui-text-secondary transition-colors"
            >
              Blogs
            </Link>
            <Link
              to="/login"
              className="hover:text-ui-text-secondary transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="hover:text-ui-text-secondary transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;

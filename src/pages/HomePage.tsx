import LandingNavBar from "../components/HomePage/LandingNavBar";
import LandingSection from "../components/HomePage/LandingSection";

export function HomePage() {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between items-center relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      {/* Background Radial Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] sm:w-[600px] h-[300px] sm:h-[400px] bg-zinc-300/20 dark:bg-zinc-700/10 blur-[100px] sm:blur-[140px] pointer-events-none rounded-full" />

      {/* Top Floating Glass Navigation */}
      <LandingNavBar />

      {/* Main Single-Screen Hero */}
      <main className="flex-1 flex items-center justify-center w-full pt-20 pb-10 relative z-10">
        <LandingSection />
      </main>

      {/* Minimal Footer */}
      <footer className="w-full py-4 text-center text-xs text-zinc-400 dark:text-zinc-500 border-t border-zinc-200/60 dark:border-zinc-900 relative z-10">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} UpFler. Productive Social Media.</span>
          <div className="flex items-center gap-4">
            <a href="/login" className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">
              Sign In
            </a>
            <a href="/signup" className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">
              Get Started
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;

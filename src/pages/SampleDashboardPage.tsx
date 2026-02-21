import { useAuthStore } from "../store/authStore";
import { useUserDataStore } from "../store/userDataStore";
import { useThemeStore } from "../store/themeStore";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { BsSun, BsMoonStarsFill } from "react-icons/bs";

const PALETTE: { label: string; cssVar: string }[] = [
  { label: "Page BG", cssVar: "--color-bg-primary" },
  { label: "Card BG", cssVar: "--color-bg-card" },
  { label: "Nav BG", cssVar: "--color-bg-nav" },
  { label: "Border", cssVar: "--color-border" },
  { label: "Text Primary", cssVar: "--color-text-primary" },
  { label: "Text Secondary", cssVar: "--color-text-secondary" },
  { label: "Text Muted", cssVar: "--color-text-muted" },
  { label: "Accent", cssVar: "--color-accent" },
  { label: "Accent FG", cssVar: "--color-accent-fg" },
];

function ThemeDemo() {
  const { theme, setTheme } = useThemeStore();

  const activeBtn =
    "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100";
  const inactiveBtn =
    "bg-transparent text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-600 hover:border-zinc-400 dark:hover:border-zinc-500";

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          Appearance
        </h3>
        <span className="text-xs bg-zinc-100 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-300 px-2.5 py-1 rounded-full font-medium">
          {theme === "light" ? "Light Mode" : "Dark Mode"}
        </span>
      </div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
        Choose how LOA looks to you. Your preference is saved across sessions.
      </p>

      {/* Mode selector */}
      <div className="flex gap-3 mb-8">
        <button
          onClick={() => setTheme("light")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-medium transition-all ${
            theme === "light" ? activeBtn : inactiveBtn
          }`}
        >
          <BsSun />
          Light
        </button>
        <button
          onClick={() => setTheme("dark")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-medium transition-all ${
            theme === "dark" ? activeBtn : inactiveBtn
          }`}
        >
          <BsMoonStarsFill />
          Dark
        </button>
      </div>

      {/* Design token palette */}
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-3">
        Design Tokens
      </p>
      <div className="grid grid-cols-3 gap-3">
        {PALETTE.map(({ label, cssVar }) => (
          <div key={label} className="flex flex-col gap-1.5">
            <div
              className="h-10 w-full rounded-lg border border-zinc-200 dark:border-zinc-600"
              style={{ background: `var(${cssVar})` }}
            />
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const logout = useAuthStore((state) => state.logout);
  const { first_name, last_name, email, username, loading, fetchUserData } =
    useUserDataStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 transition-colors duration-200">
      {/* Nav */}
      <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
          LOA
        </h1>
        <div className="flex items-center gap-3">
          {!loading && (
            <span className="text-zinc-600 dark:text-zinc-400 text-sm hidden sm:block">
              {first_name} {last_name}
            </span>
          )}
          <button
            onClick={toggleTheme}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            {theme === "light" ? (
              <BsMoonStarsFill className="text-base" />
            ) : (
              <BsSun className="text-base" />
            )}
          </button>
          <button
            onClick={handleLogout}
            className="bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 px-4 py-2 rounded-lg text-sm hover:bg-zinc-700 dark:hover:bg-zinc-300 transition"
          >
            Log Out
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-6">
        <div>
          <h2 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-1">
            Welcome back{!loading && first_name ? `, ${first_name}` : ""}!
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400">
            Here's your account overview.
          </p>
        </div>

        {/* User info card */}
        {loading ? (
          <div className="text-zinc-400 dark:text-zinc-500">
            Loading your info...
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 divide-y divide-zinc-100 dark:divide-zinc-700">
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                Full Name
              </span>
              <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
                {first_name} {last_name}
              </span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                Username
              </span>
              <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
                @{username}
              </span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                Email
              </span>
              <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
                {email}
              </span>
            </div>
          </div>
        )}

        {/* Theme demo */}
        <ThemeDemo />
      </main>
    </div>
  );
}

export default Dashboard;

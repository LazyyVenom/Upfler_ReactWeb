import type { ReactElement } from "react";
import { FaGoogle } from "react-icons/fa";
import { FiSun, FiMoon, FiArrowLeft } from "react-icons/fi";
import { getApiUrl, endpoints } from "../services/api";
import { useCallback } from "react";
import { useThemeStore } from "../store/themeStore";
import upflerIconDark from "../assets/icons/upfler-icon.svg";
import upflerIconLight from "../assets/icons/upfler-icon-light.svg";

type InputFieldsSetType = {
  Inputs: ReactElement;
  isLogin?: boolean;
};

function AuthPageGen({ Inputs, isLogin }: InputFieldsSetType) {
  const { theme, toggleTheme } = useThemeStore();

  const handleGoogleAuth = useCallback(() => {
    window.open(getApiUrl(endpoints.google_auth), "_self");
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col justify-between items-center px-4 py-8 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      {/* Top Header Bar */}
      <header className="w-full max-w-md flex items-center justify-between py-2">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </a>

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
      </header>

      {/* Main Centered Auth Card */}
      <main className="w-full max-w-md my-auto">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors">
          {/* Card Header & Brand Logo */}
          <div className="flex flex-col items-center text-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl overflow-hidden mb-1 flex items-center justify-center">
              <img
                src={theme === "dark" ? upflerIconLight : upflerIconDark}
                alt="UpFler Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {isLogin
                ? "Enter your credentials to continue your progress"
                : "Join the community and start building daily habits"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full py-3 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 text-zinc-950 dark:text-zinc-50 text-sm sm:text-base font-semibold flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <FaGoogle className="w-4 h-4 text-zinc-950 dark:text-zinc-50" />
              <span>{isLogin ? "Log In with Google" : "Sign Up with Google"}</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              <span className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                OR
              </span>
              <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            </div>

            {/* Form Inputs (Login / Signup) */}
            {Inputs}

            {/* Switch Mode Link */}
            <div className="pt-2 text-center text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <a
                className="font-semibold text-zinc-950 dark:text-zinc-50 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 hover:opacity-80 transition-opacity"
                href={isLogin ? "/signup" : "/login"}
              >
                {isLogin ? "Sign up" : "Log in"}
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full max-w-md text-center text-xs text-zinc-400 dark:text-zinc-600 py-2">
        © {new Date().getFullYear()} UpFler. Distraction-free habit growth.
      </footer>
    </div>
  );
}

export default AuthPageGen;

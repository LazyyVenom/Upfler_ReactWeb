import { Link, useLocation } from "react-router-dom";
import type { ReactElement } from "react";
import { FaGoogle } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { getApiUrl, endpoints } from "@/core/api/client";
import { useCallback } from "react";
import { useThemeStore } from "@/shared/store/themeStore";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import { Button } from "@/shared/components/Button";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { GOOGLE_RETURN_KEY } from "@/features/auth/utils/googleReturn";

type InputFieldsSetType = {
  Inputs?: ReactElement;
  isLogin?: boolean;
};

function AuthPageGen({ Inputs, isLogin }: InputFieldsSetType) {
  const theme = useThemeStore((s) => s.theme);
  const location = useLocation();

  const handleGoogleAuth = useCallback(() => {
    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    if (from) {
      sessionStorage.setItem(GOOGLE_RETURN_KEY, from.pathname + (from.search ?? ""));
    } else {
      sessionStorage.removeItem(GOOGLE_RETURN_KEY);
    }
    window.open(getApiUrl(endpoints.google_auth), "_self");
  }, [location.state]);

  return (
    <div className="min-h-screen w-full flex flex-col justify-between items-center px-4 py-8 bg-ui-base text-ui-text transition-colors duration-200">
      <header className="w-full max-w-md flex items-center justify-between py-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-ui-text-secondary hover:text-ui-text transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>

        <ThemeToggle />
      </header>

      <main className="w-full max-w-md my-auto">
        <div className="p-6 sm:p-8 rounded-2xl bg-ui-surface border border-ui-border transition-colors">
          <div className="flex flex-col items-center text-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl overflow-hidden mb-1 flex items-center justify-center">
              <img
                src={theme === "dark" ? upflerIconLight : upflerIconDark}
                alt="UpFler Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ui-text">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-xs sm:text-sm text-ui-text-secondary">
              {isLogin
                ? "Enter your credentials to continue your progress"
                : "Join the community and start building daily habits"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <Button
              type="button"
              variant="outline"
              fullWidth
              size="md"
              leftIcon={<FaGoogle className="w-4 h-4 text-ui-text" />}
              onClick={handleGoogleAuth}
              className="py-3 text-sm sm:text-base font-semibold"
            >
              {isLogin ? "Log In with Google" : "Sign Up with Google"}
            </Button>

            {Inputs && (
              <>
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-ui-active" />
                  <span className="text-xs font-semibold tracking-wider text-ui-text-faded uppercase">
                    OR
                  </span>
                  <div className="h-px flex-1 bg-ui-active" />
                </div>

                {Inputs}
              </>
            )}

            <div className="pt-2 text-center text-xs sm:text-sm text-ui-text-secondary">
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <Link
                className="font-semibold text-ui-text underline decoration-ui-border-bold underline-offset-4 hover:opacity-80 transition-opacity"
                to={isLogin ? "/signup" : "/login"}
                state={location.state}
              >
                {isLogin ? "Sign up" : "Log in"}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-md text-center text-xs text-ui-text-faded py-2">
        © {new Date().getFullYear()} UpFler. Distraction-free habit growth.
      </footer>
    </div>
  );
}

export default AuthPageGen;

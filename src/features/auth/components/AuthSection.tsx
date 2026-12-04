import { Link, useLocation } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { getApiUrl, endpoints } from "@/core/api/client";
import { useCallback } from "react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useThemeStore } from "@/shared/store/themeStore";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import { Button } from "@/shared/components/Button";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { GOOGLE_RETURN_KEY } from "@/features/auth/utils/googleReturn";
import { createGoogleChallenge } from "@/features/auth/utils/googlePkce";
import { SignInFailureCard } from "@/features/auth/components/SignInFailureCard";

function AuthPageGen() {
  const theme = useThemeStore((s) => s.theme);
  const notice = useAuthStore((state) => state.notice);
  const signInFailure = useAuthStore((state) => state.signInFailure);
  const location = useLocation();

  const handleGoogleAuth = useCallback(async () => {
    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    if (from) {
      sessionStorage.setItem(GOOGLE_RETURN_KEY, from.pathname + (from.search ?? ""));
    } else {
      sessionStorage.removeItem(GOOGLE_RETURN_KEY);
    }
    useAuthStore.getState().setSignInFailure(null);
    try {
      const challenge = await createGoogleChallenge();
      const query = new URLSearchParams({ platform: "web", code_challenge: challenge });
      window.location.assign(`${getApiUrl(endpoints.google_login)}?${query.toString()}`);
    } catch {
      useAuthStore
        .getState()
        .setSignInFailure({ kind: navigator.onLine ? "failed" : "offline" });
    }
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
              Welcome to Upfler
            </h1>
            <p className="text-xs sm:text-sm text-ui-text-secondary">
              Join the community and start building daily habits
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {signInFailure && <SignInFailureCard failure={signInFailure} />}
            {notice && (
              <div className="bg-ui-surface-inset border border-ui-border text-ui-text-secondary px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
                {notice}
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              fullWidth
              size="md"
              leftIcon={<FaGoogle className="w-4 h-4 text-ui-text" />}
              onClick={handleGoogleAuth}
              className="py-3 text-sm sm:text-base font-semibold"
            >
              Continue with Google
            </Button>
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

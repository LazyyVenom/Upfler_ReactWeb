import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { getAuthRedirectUrl, endpoints } from "@/core/api/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useThemeStore } from "@/shared/store/themeStore";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import { Button } from "@/shared/components/Button";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { cleanClaimUsername } from "@/features/auth/utils/googleReturn";
import { track } from "@/lib/analytics";
import { createGoogleChallenge } from "@/features/auth/utils/googlePkce";
import { SignInFailureCard } from "@/features/auth/components/SignInFailureCard";
import { AuthConsent } from "@/features/auth/components/AuthConsent";
import {
  sanitizeUsernameInput,
  validateUsername,
} from "@/features/auth/validation/authSchemas";
import { useUsernameAvailability } from "@/features/auth/hooks/useUsernameAvailability";

const START_RESET_MS = 15000;

function AuthPageGen() {
  const theme = useThemeStore((s) => s.theme);
  const notice = useAuthStore((state) => state.notice);
  const signInFailure = useAuthStore((state) => state.signInFailure);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const hasClaimParam = searchParams.has("username");
  const [claimUsername, setClaimUsername] = useState(() =>
    sanitizeUsernameInput(searchParams.get("username") ?? ""),
  );

  const cleanUsername = claimUsername.trim().toLowerCase();
  const usernameError =
    hasClaimParam && cleanUsername.length > 0
      ? validateUsername(cleanUsername)
      : null;
  const availability = useUsernameAvailability(
    cleanUsername,
    hasClaimParam && cleanUsername.length > 0 && usernameError === null,
  );
  const blockContinue =
    hasClaimParam &&
    cleanUsername.length > 0 &&
    (usernameError !== null ||
      availability === "taken" ||
      availability === "checking");

  const [starting, setStarting] = useState(false);
  const startingRef = useRef(false);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      startingRef.current = false;
      setStarting(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    if (!starting) return;
    const timer = window.setTimeout(() => {
      startingRef.current = false;
      setStarting(false);
    }, START_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [starting]);

  const handleGoogleAuth = useCallback(async () => {
    if (blockContinue || startingRef.current) return;
    startingRef.current = true;
    setStarting(true);
    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    useAuthStore.getState().setSignInFailure(null);
    try {
      const challenge = await createGoogleChallenge({
        username: hasClaimParam ? cleanClaimUsername(cleanUsername) : null,
        returnPath: from ? from.pathname + (from.search ?? "") : null,
      });
      const query = new URLSearchParams({ platform: "web", code_challenge: challenge });
      window.location.assign(`${getAuthRedirectUrl(endpoints.google_login)}?${query.toString()}`);
    } catch {
      startingRef.current = false;
      setStarting(false);
      const kind = navigator.onLine ? "failed" : "offline";
      track("sign_in_failed", { method: "google", kind, reason: "start" });
      useAuthStore.getState().setSignInFailure({ kind });
    }
  }, [blockContinue, cleanUsername, hasClaimParam, location.state]);

  return (
    <div className="min-h-screen w-full flex flex-col justify-between items-center px-4 py-8 bg-ui-base text-ui-text transition-colors duration-200">
      <header className="w-full max-w-md flex items-center justify-between py-2">
        <Link
          to="/"
          className="-ml-2 inline-flex items-center gap-2 h-11 px-2 rounded-xl text-xs sm:text-sm font-medium text-ui-text-secondary hover:text-ui-text transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>

        <ThemeToggle className="-mr-2 w-11 h-11 inline-flex items-center justify-center" />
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
              Welcome to UpFler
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
            {hasClaimParam && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="claim-username"
                  className="text-xs font-semibold text-ui-text-secondary"
                >
                  Username
                </label>
                <div className="flex items-center rounded-xl border border-ui-border bg-ui-surface-inset px-3 py-2.5 focus-within:border-ui-accent transition-colors">
                  <span className="pr-1 text-sm font-semibold text-ui-text-muted select-none font-mono">
                    u/
                  </span>
                  <input
                    id="claim-username"
                    type="text"
                    value={claimUsername}
                    onChange={(e) =>
                      setClaimUsername(sanitizeUsernameInput(e.target.value))
                    }
                    placeholder="yourname"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={25}
                    className="w-full min-w-0 bg-transparent text-sm font-medium text-ui-text placeholder:text-ui-text-muted outline-none"
                  />
                </div>
                {cleanUsername.length > 0 && (usernameError || availability === "taken") && (
                  <span className="text-xs text-ui-danger">
                    {usernameError ?? "Username is taken"}
                  </span>
                )}
                {cleanUsername.length > 0 && !usernameError && availability === "checking" && (
                  <span className="text-xs text-ui-text-muted">
                    Checking availability...
                  </span>
                )}
                {cleanUsername.length > 0 && !usernameError && availability === "available" && (
                  <span className="text-xs text-ui-success">Available</span>
                )}
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              fullWidth
              size="md"
              disabled={blockContinue}
              loading={starting}
              leftIcon={<FaGoogle className="w-4 h-4 text-ui-text" />}
              onClick={handleGoogleAuth}
              className="py-3 text-sm sm:text-base font-semibold"
            >
              Continue with Google
            </Button>
            <AuthConsent />
          </div>
        </div>
      </main>

      <footer className="w-full max-w-md text-center text-xs text-ui-text-muted py-2">
        © {new Date().getFullYear()} UpFler. Distraction-free habit growth.
      </footer>
    </div>
  );
}

export default AuthPageGen;

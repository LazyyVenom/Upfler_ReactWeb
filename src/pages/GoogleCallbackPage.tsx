import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { track } from "@/lib/analytics";
import { useAuthStore } from "@/features/auth/store/authStore";
import {
  completeGoogleSignIn,
  finishGoogleSignIn,
} from "@/features/auth/utils/googlePkce";
import { primeSession } from "@/core/session/primeSession";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    void completeGoogleSignIn().then((result) => {
      if (!active) return;
      finishGoogleSignIn();
      const auth = useAuthStore.getState();
      if (!result.ok) {
        track("sign_in_failed", {
          method: "google",
          kind: result.kind,
          reason: result.reason,
        });
        auth.setSignInFailure({ kind: result.kind, detail: result.detail });
        navigate("/login", { replace: true });
        return;
      }
      if (auth.accessToken) auth.logout();
      auth.applyTokens(result.tokens.access_token, result.tokens.refresh_token);
      const target = result.returnPath ?? "/home";
      primeSession(target);
      track("user_logged_in", { method: "google" });
      navigate(target, { replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 min-h-dvh bg-ui-base text-center px-6">
      <title>Signing you in · UpFler</title>
      <span
        aria-hidden="true"
        className="h-8 w-8 rounded-full border-2 border-ui-border border-t-ui-text animate-spin"
      />
      <p role="status" className="text-sm font-semibold text-ui-text-secondary">
        Signing you in…
      </p>
    </div>
  );
};

export default GoogleCallbackPage;

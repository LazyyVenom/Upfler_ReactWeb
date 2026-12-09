import axios from "axios";
import { track } from "@/lib/analytics";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore, type SignInFailureKind } from "@/features/auth/store/authStore";
import {
  takeGoogleClaimUsername,
  takeGoogleReturnPath,
} from "@/features/auth/utils/googleReturn";
import {
  takeGoogleCallbackParams,
  takeGoogleVerifier,
} from "@/features/auth/utils/googlePkce";
import { exchangeGoogleCode } from "@/features/auth/services/sessionApi";
import { getApiError } from "@/core/api/errors";
import { FailurePet } from "@/shared/components/Failure/FailurePet";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = takeGoogleCallbackParams();
    const code = params.get("code");
    const verifier = takeGoogleVerifier();
    const returnPath = takeGoogleReturnPath();
    const claimedUsername = takeGoogleClaimUsername();

    const fail = (kind: SignInFailureKind, detail?: string) => {
      useAuthStore.getState().setSignInFailure({ kind, detail });
      navigate("/login", { replace: true });
    };

    if (!code) {
      fail(params.get("error") === "access_denied" ? "cancelled" : "failed");
      return;
    }
    if (!verifier) {
      fail("expired");
      return;
    }

    exchangeGoogleCode(code, verifier, claimedUsername)
      .then((tokens) => {
        const auth = useAuthStore.getState();
        if (auth.accessToken) auth.logout();
        auth.applyTokens(tokens.access_token, tokens.refresh_token);
        track("user_logged_in", { method: "google" });
        navigate(returnPath ?? "/home", { replace: true });
      })
      .catch((err: unknown) => {
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        if (status === 409) {
          const detail = getApiError(err, "");
          fail("exists", detail || undefined);
          return;
        }
        if (status === 429) {
          fail("rateLimited");
          return;
        }
        if (status === 400 || status === 401 || status === 410) {
          fail("expired");
          return;
        }
        if (axios.isAxiosError(err) && !err.response && !navigator.onLine) {
          fail("offline");
          return;
        }
        fail("failed");
      });
  }, [navigate]);

  return (
    <div className="landing-mono flex flex-col items-center justify-center gap-4 min-h-dvh bg-ui-base text-center px-6">
      <title>Signing you in · UpFler</title>
      <FailurePet
        kind="update"
        pet={{ species: "fox", mood: "ecstatic", anim: "happy" }}
        size={112}
      />
      <p role="status" className="text-sm font-semibold text-ui-text-secondary">
        Signing you in with Google
      </p>
    </div>
  );
};

export default GoogleCallbackPage;

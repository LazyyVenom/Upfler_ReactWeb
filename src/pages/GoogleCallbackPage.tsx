import axios from "axios";
import { track } from "@/lib/analytics";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { takeGoogleReturnPath } from "@/features/auth/utils/googleReturn";
import {
  takeGoogleCallbackParams,
  takeGoogleVerifier,
} from "@/features/auth/utils/googlePkce";
import { exchangeGoogleCode } from "@/features/auth/services/sessionApi";
import { getApiError, RATE_LIMIT_MESSAGE } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";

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

    const fail = (message: string) => {
      useToastStore.getState().push({ text: message });
      navigate("/login", { replace: true });
    };

    if (!code) {
      fail(
        params.get("error") === "access_denied"
          ? "Google sign-in was cancelled"
          : "Google sign-in failed. Please try again.",
      );
      return;
    }
    if (!verifier) {
      fail("Google sign-in could not be verified. Please try again.");
      return;
    }

    exchangeGoogleCode(code, verifier)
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
          useAuthStore
            .getState()
            .setNotice(getApiError(err, "An account with this email already exists."));
          navigate("/login", { replace: true });
          return;
        }
        if (status === 429) {
          fail(RATE_LIMIT_MESSAGE);
          return;
        }
        fail("Google sign-in failed. Please try again.");
      });
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-ui-base">
      <p className="text-xl text-ui-text-secondary">
        Logging you in with Google...
      </p>
    </div>
  );
};

export default GoogleCallbackPage;

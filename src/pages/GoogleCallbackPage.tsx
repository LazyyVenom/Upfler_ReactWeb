import { track } from "@/lib/analytics";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { takeGoogleReturnPath } from "@/features/auth/utils/googleReturn";
import { isAccessTokenValid } from "@/features/auth/services/sessionApi";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    const returnPath = takeGoogleReturnPath();

    if (!access_token || !refresh_token) {
      navigate("/login", { replace: true });
      return;
    }

    void isAccessTokenValid(access_token).then((valid) => {
      if (!valid) {
        navigate("/login", { replace: true });
        return;
      }
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      syncFromStorage();
      track("user_logged_in", { method: "google" });
      navigate(returnPath ?? "/home", { replace: true });
    });
  }, [navigate, syncFromStorage]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-ui-base">
      <p className="text-xl text-ui-text-secondary">
        Logging you in with Google...
      </p>
    </div>
  );
};

export default GoogleCallbackPage;

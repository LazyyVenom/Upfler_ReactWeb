import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { takeGoogleReturnPath } from "@/features/auth/utils/googleReturn";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    const returnPath = takeGoogleReturnPath();

    if (access_token && refresh_token) {
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      syncFromStorage();
      navigate(returnPath ?? "/home", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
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

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setRefreshToken = useAuthStore((state) => state.setRefreshToken);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    if (access_token && refresh_token) {
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      setAccessToken(access_token);
      setRefreshToken(refresh_token);
      navigate("/dashboard", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [navigate, setAccessToken, setRefreshToken]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-ui-base">
      <p className="text-xl text-ui-text-secondary">
        Logging you in with Google...
      </p>
    </div>
  );
};

export default GoogleCallbackPage;

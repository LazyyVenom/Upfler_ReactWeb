import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function useLoginRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(() => {
    navigate("/login", { state: { from: location } });
  }, [navigate, location]);
}

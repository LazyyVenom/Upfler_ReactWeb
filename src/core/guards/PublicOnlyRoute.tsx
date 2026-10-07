import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";

export function PublicOnlyRoute() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const from = (useLocation().state as { from?: { pathname: string; search?: string } } | null)?.from;

  if (accessToken) {
    return <Navigate to={from ? from.pathname + (from.search ?? "") : "/home"} replace />;
  }

  return <Outlet />;
}

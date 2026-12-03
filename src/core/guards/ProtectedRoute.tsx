import type { ReactNode } from "react";
import { Navigate, Outlet, matchPath, useLocation } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";

interface ProtectedRouteProps {
  anonymous?: { path: string; element: ReactNode };
}

export function ProtectedRoute({ anonymous }: ProtectedRouteProps) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const location = useLocation();

  if (!accessToken) {
    if (anonymous && matchPath(anonymous.path, location.pathname)) {
      return anonymous.element;
    }
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

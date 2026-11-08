import { useAuthStore } from "@/features/auth/store/authStore";

export function usePublicFallback(): string {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  return isLoggedIn ? "/home" : "/";
}

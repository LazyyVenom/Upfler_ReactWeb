import { useLocation, useSearchParams } from "react-router-dom";
import AuthPageGen from "@/features/auth/components/AuthSection";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { AUTH_DESCRIPTION, LOGIN_TITLE, SIGNUP_TITLE } from "@/shared/seo/site";

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const state = useLocation().state as { signup?: boolean } | null;
  const signup = Boolean(state?.signup) || searchParams.has("username");
  usePageMeta({
    title: signup ? SIGNUP_TITLE : LOGIN_TITLE,
    description: AUTH_DESCRIPTION,
    path: "/login",
  });
  return <AuthPageGen />;
}

export default LoginPage;

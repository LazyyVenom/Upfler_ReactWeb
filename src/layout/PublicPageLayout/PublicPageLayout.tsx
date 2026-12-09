import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useThemeStore } from "@/shared/store/themeStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { usePublicFallback } from "./usePublicFallback";
import { AuthLinks } from "@/features/auth/components/AuthLinks";

function hasHistory(): boolean {
  const state = window.history.state as { idx?: number } | null;
  return (state?.idx ?? 0) > 0;
}

interface PublicPageLayoutProps {
  heading: string;
  children: ReactNode;
}

function PublicPageLayout({ heading, children }: PublicPageLayoutProps) {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.theme);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const selfUsername = useUserDataStore((s) => s.username);
  const fetchUserData = useUserDataStore((s) => s.fetchUserData);
  const fallback = usePublicFallback();

  useEffect(() => {
    if (isLoggedIn && !selfUsername) void fetchUserData();
  }, [isLoggedIn, selfUsername, fetchUserData]);

  const goBack = () => {
    if (hasHistory()) navigate(-1);
    else navigate(fallback);
  };

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh w-full sm:p-4 lg:p-5 pb-safe flex justify-center">
      <div className="w-full max-w-2xl flex flex-col sm:gap-4">
        <header className="sticky top-0 z-30 sm:static w-full flex items-center justify-between gap-2 px-3 sm:px-5 pt-[calc(0.625rem+env(safe-area-inset-top))] pb-2.5 sm:py-2.5 border-b sm:border border-ui-border bg-ui-base/85 backdrop-blur-xl sm:bg-ui-surface sm:rounded-2xl sm:shadow-2xs">
          <Link to={fallback} className="flex items-center gap-2 shrink-0 group">
            <img
              src={theme === "dark" ? upflerIconLight : upflerIconDark}
              alt="UpFler Logo"
              width={22}
              height={22}
              className="rounded-md"
            />
            <span className="font-extrabold tracking-wide text-sm text-ui-text-heading group-hover:text-ui-accent transition-colors">
              UpFler
            </span>
          </Link>
          {!isLoggedIn && <AuthLinks />}
        </header>
        <main className="w-full sm:rounded-2xl sm:border sm:border-ui-border sm:bg-ui-surface sm:shadow-2xs px-4 pt-3 pb-6 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="p-2 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
            >
              <FaArrowLeft size={12} />
            </button>
            <h1 className="text-base font-bold text-ui-text-heading">
              {heading}
            </h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default PublicPageLayout;

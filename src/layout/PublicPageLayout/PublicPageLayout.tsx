import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { usePublicFallback } from "./usePublicFallback";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { NavBrand } from "@/layout/MarketingLayout/components/NavBrand";
import { NavActions } from "@/layout/MarketingLayout/components/NavActions";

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
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const ensureUserData = useUserDataStore((s) => s.ensureUserData);
  const fallback = usePublicFallback();

  useEffect(() => {
    if (isLoggedIn) void ensureUserData();
  }, [isLoggedIn, ensureUserData]);

  const goBack = () => {
    if (hasHistory()) navigate(-1);
    else navigate(fallback);
  };

  const title = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={goBack}
        aria-label="Back"
        className="-ml-2 w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
      >
        <FaArrowLeft size={12} />
      </button>
      <h1 className="text-base font-bold text-ui-text-heading">
        {heading}
      </h1>
    </div>
  );

  if (isLoggedIn) {
    return (
      <DashboardBase
        main={
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
            {title}
            {children}
          </div>
        }
      />
    );
  }

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh w-full sm:p-4 lg:p-5 pb-safe flex justify-center">
      <div className="w-full max-w-2xl flex flex-col sm:gap-4">
        <header className="sticky top-0 z-30 sm:static w-full flex items-center justify-between gap-2 pl-3 pr-1.5 sm:px-4 pt-[calc(0.25rem+env(safe-area-inset-top))] pb-1 sm:py-1.5 border-b sm:border border-ui-border bg-ui-base/85 backdrop-blur-xl sm:bg-ui-surface sm:rounded-2xl sm:shadow-2xs">
          <NavBrand to={fallback} />
          <NavActions returnHere />
        </header>
        <main className="w-full sm:rounded-2xl sm:border sm:border-ui-border sm:bg-ui-surface sm:shadow-2xs px-4 pt-3 pb-6 sm:p-5 flex flex-col gap-4">
          {title}
          {children}
        </main>
      </div>
    </div>
  );
}

export default PublicPageLayout;

import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import { NavBrand } from "@/layout/MarketingLayout/components/NavBrand";
import { NavActions } from "@/layout/MarketingLayout/components/NavActions";

function OtherPageLayout() {
  const ensureUserData = useUserDataStore((s) => s.ensureUserData);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));

  useEffect(() => {
    if (isLoggedIn) void ensureUserData();
  }, [isLoggedIn, ensureUserData]);

  if (isLoggedIn) {
    return (
      <div className="w-full lg:flex-1 min-w-0 lg:h-full flex flex-col lg:flex-row lg:gap-4.5 lg:overflow-hidden">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh lg:h-dvh w-full overflow-x-clip lg:overflow-hidden lg:p-5 pb-safe flex justify-center">
      <div className="w-full max-w-[1380px] lg:h-full flex flex-col lg:gap-3 min-w-0">
        <header className="sticky top-0 z-30 lg:static w-full shrink-0 flex items-center justify-between gap-2 pl-3 pr-1.5 sm:px-4 pt-[calc(0.25rem+env(safe-area-inset-top))] pb-1 lg:py-1.5 border-b lg:border border-ui-border bg-ui-base/85 backdrop-blur-xl lg:bg-ui-surface lg:rounded-2xl lg:shadow-2xs">
          <NavBrand to="/" />
          <NavActions returnHere />
        </header>

        <div className="flex-1 min-w-0 lg:h-full flex flex-col lg:flex-row lg:gap-4.5 lg:overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default OtherPageLayout;

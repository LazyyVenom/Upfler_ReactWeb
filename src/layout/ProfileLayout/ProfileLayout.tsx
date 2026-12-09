import { useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useThemeStore } from "@/shared/store/themeStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { FaArrowLeft } from "react-icons/fa";
import { useAuthStore } from "@/features/auth/store/authStore";
import { AuthLinks } from "@/features/auth/components/AuthLinks";

function OtherPageLayout() {
  const theme = useThemeStore((s) => s.theme);
  const selfUsername = useUserDataStore((s) => s.username);
  const fetchUserData = useUserDataStore((s) => s.fetchUserData);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const home = isLoggedIn ? "/home" : "/";

  useEffect(() => {
    if (isLoggedIn && !selfUsername) void fetchUserData();
  }, [isLoggedIn, selfUsername, fetchUserData]);

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh lg:h-dvh w-full overflow-x-clip lg:overflow-hidden p-3 sm:p-4 lg:p-5 flex justify-center">
      <div className="w-full max-w-[1380px] lg:h-full flex flex-col gap-3 min-w-0">
        <header className="w-full shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs">
          <Link
            to={home}
            aria-label="Home"
            className="flex items-center gap-2 shrink-0 text-xs font-medium text-ui-text-muted hover:text-ui-text p-1.5 rounded-xl hover:bg-ui-hover transition-colors"
          >
            <FaArrowLeft size={11} />
            <span className="hidden min-[380px]:inline">Home</span>
          </Link>

          <Link to={home} className="flex items-center gap-2 shrink-0 group">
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

        <div className="flex-1 min-w-0 lg:h-full flex flex-col lg:flex-row gap-3.5 lg:gap-4.5 lg:overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default OtherPageLayout;

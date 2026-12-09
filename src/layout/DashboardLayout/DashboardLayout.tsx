import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { FaBars, FaBell } from "react-icons/fa";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import LeftSection from "@/layout/DashboardLayout/LeftSection";
import { FloatingPetCompanion } from "@/features/pets";
import FocusSessionHost from "@/features/timer/components/FocusSessionHost";
import { useThemeStore } from "@/shared/store/themeStore";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";

function DashboardLayout() {
  const { pathname } = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const mobileMenuOpen = menuOpenPath === pathname;
  const theme = useThemeStore((s) => s.theme);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh lg:h-dvh w-full overflow-x-clip lg:overflow-hidden p-3 sm:p-4 lg:p-5 flex justify-center relative">
      <div className="w-full max-w-[1380px] lg:h-full flex flex-col lg:flex-row gap-3 lg:gap-4.5 min-w-0">
        <header className="lg:hidden w-full shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs">
          <button
            type="button"
            onClick={() => setMenuOpenPath(pathname)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="p-2 -ml-1 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
          >
            <FaBars size={15} />
          </button>

          <Link to="/home" className="flex items-center gap-2 shrink-0 group">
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

          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative p-2 -mr-1 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors"
          >
            <FaBell size={15} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-ui-accent text-ui-accent-contrast text-[9px] font-bold flex items-center justify-center leading-none">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
        </header>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-ui-scrim backdrop-blur-xs"
              onClick={() => setMenuOpenPath(null)}
              aria-hidden="true"
            />
            <div className="relative z-10 h-full w-72 max-w-[85vw] p-3">
              <LeftSection
                className="flex h-full w-full"
                onClose={() => setMenuOpenPath(null)}
              />
            </div>
          </div>
        )}

        <LeftSection />
        <Outlet />
      </div>
      <FloatingPetCompanion />
      <FocusSessionHost />
    </div>
  );
}

export default DashboardLayout;

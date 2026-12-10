import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import LeftSection from "@/layout/DashboardLayout/LeftSection";
import MobileTopBar from "@/layout/DashboardLayout/MobileTopBar";
import MobileTabBar from "@/layout/DashboardLayout/MobileTabBar";
import MobileMoreSheet from "@/layout/DashboardLayout/MobileMoreSheet";
import { FloatingPetCompanion } from "@/features/pets";
import FocusSessionHost from "@/features/timer/components/FocusSessionHost";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar";
import { tokenUserId, useAuthStore } from "@/features/auth/store/authStore";

function DashboardLayout() {
  const { pathname } = useLocation();
  const [moreOpenPath, setMoreOpenPath] = useState<string | null>(null);
  const moreOpen = moreOpenPath === pathname;
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const username = useUserDataStore((s) => s.username);
  const avatarUrl = useUserDataStore((s) => s.avatar_url);
  const userId = useAuthStore((s) => tokenUserId(s.accessToken));

  return (
    <div
      key={userId ?? ""}
      className="bg-ui-base text-ui-text min-h-dvh lg:h-dvh w-full overflow-x-clip lg:overflow-hidden lg:p-5 flex flex-col items-center lg:flex-row lg:justify-center relative pb-tabbar lg:pb-5"
    >
      <MobileTopBar
        homeHref="/home"
        leading={
          <Link
            to="/you"
            aria-label="You"
            className="p-1 -ml-0.5 rounded-full active:opacity-70 transition-opacity"
          >
            <UserAvatar src={avatarUrl} username={username} size={28} />
          </Link>
        }
        trailing={
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative p-2.5 -mr-1 rounded-full text-ui-text-muted hover:text-ui-text active:bg-ui-hover transition-colors"
          >
            <FaBell size={17} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-ui-accent text-ui-accent-contrast text-[9px] font-bold flex items-center justify-center leading-none">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
        }
      />

      <div className="w-full max-w-[1380px] lg:h-full flex flex-col lg:flex-row lg:gap-4.5 min-w-0">
        <LeftSection />
        <Outlet />
      </div>

      <MobileTabBar moreOpen={moreOpen} onOpenMore={() => setMoreOpenPath(pathname)} />
      {moreOpen && <MobileMoreSheet onClose={() => setMoreOpenPath(null)} />}
      <FloatingPetCompanion />
      <FocusSessionHost />
    </div>
  );
}

export default DashboardLayout;

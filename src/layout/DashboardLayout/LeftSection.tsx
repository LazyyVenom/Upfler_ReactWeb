import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import { FloatingPetCompanion } from "@/features/pets";

function LogoTitle() {
  const theme = useThemeStore((s) => s.theme);
  return (
    <div className="flex w-full py-4 px-5 items-center gap-3 text-ui-text text-base border-b border-ui-border bg-ui-surface shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={theme === "dark" ? upflerIconLight : upflerIconDark}
          alt="UpFler Logo"
          width={28}
          height={28}
          className="rounded-lg shadow-xs shrink-0"
        />
        <span className="font-extrabold tracking-wide text-lg text-ui-text-heading truncate">
          UpFler
        </span>
      </div>
    </div>
  );
}

function LeftSection() {
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const ensureUnreadCount = useNotificationsStore((s) => s.ensureUnreadCount);
  const { pathname } = useLocation();
  useEffect(() => {
    void ensureUnreadCount();
  }, [ensureUnreadCount, pathname]);

  return (
    <div
      className="hidden lg:flex h-full w-64 xl:w-74 shrink-0 flex-col rounded-2xl border border-ui-border bg-ui-surface shadow-2xs overflow-hidden"
    >
      <LogoTitle />
      <nav className="flex flex-col gap-1 px-3 py-1 flex-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <SideBarElement
            key={item.link}
            title={item.title}
            link={item.link}
            icon={item.icon}
            count={item.showUnread ? unreadCount : undefined}
          />
        ))}
      </nav>

      <div className="flex flex-col gap-2 p-3 border-t border-ui-border bg-ui-surface mt-auto shrink-0">
        <FloatingPetCompanion />
        <ProfileElement />
      </div>
    </div>
  );
}

export default LeftSection;

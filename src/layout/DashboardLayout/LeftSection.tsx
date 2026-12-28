import { Brand } from "@/shared/components/Brand";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import { FloatingPetCompanion } from "@/features/pets";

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
      <div className="flex items-center py-4 px-5 border-b border-ui-border shrink-0">
        <Brand />
      </div>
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

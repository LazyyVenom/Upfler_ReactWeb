import { NavLink, useLocation } from "react-router-dom";
import { FaEllipsisH } from "react-icons/fa";
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from "@/layout/DashboardLayout/navItems";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";

interface MobileTabBarProps {
  moreOpen: boolean;
  onOpenMore: () => void;
}

const TAB_CLASS =
  "relative flex-1 flex flex-col items-center justify-center gap-1 h-full text-[10px] font-semibold tracking-wide transition-colors cursor-pointer select-none";

function MobileTabBar({ moreOpen, onOpenMore }: MobileTabBarProps) {
  const { pathname } = useLocation();
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const onSecondary = SECONDARY_NAV_ITEMS.some((item) => pathname.startsWith(item.link));

  return (
    <nav
      aria-label="Primary"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-ui-border bg-ui-surface/90 backdrop-blur-xl pb-safe"
    >
      <div className="flex items-stretch h-(--tabbar-h) max-w-xl mx-auto">
        {PRIMARY_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.link}
            to={item.link}
            className={({ isActive }) =>
              `${TAB_CLASS} ${isActive ? "text-ui-text" : "text-ui-text-faded hover:text-ui-text-muted"}`
            }
          >
            <span className="text-[19px] leading-none">{item.icon}</span>
            <span>{item.shortTitle ?? item.title}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onOpenMore}
          aria-expanded={moreOpen}
          aria-label="More"
          className={`${TAB_CLASS} ${moreOpen || onSecondary ? "text-ui-text" : "text-ui-text-faded hover:text-ui-text-muted"}`}
        >
          <span className="text-[19px] leading-none">
            <FaEllipsisH />
          </span>
          <span>More</span>
          {unreadCount > 0 && (
            <span className="absolute top-2 left-1/2 ml-2 w-2 h-2 rounded-full bg-ui-accent" />
          )}
        </button>
      </div>
    </nav>
  );
}

export default MobileTabBar;

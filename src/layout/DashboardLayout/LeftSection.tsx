import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import {
  FaSearch,
  FaHome,
  FaBell,
  FaLeaf,
  FaTrophy,
  FaBookmark,
  FaChartLine,
  FaTasks,
  FaUser,
  FaClock,
  FaLightbulb,
} from "react-icons/fa";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";

function LogoTitle() {
  const theme = useThemeStore((s) => s.theme);
  return (
    <div className="flex w-full py-4 px-5 items-center gap-3 text-ui-text text-base justify-start border-b border-ui-border bg-ui-surface">
      <img
        src={theme === "dark" ? upflerIconLight : upflerIconDark}
        alt="UpFler Logo"
        width={28}
        height={28}
        className="rounded-lg shadow-xs"
      />
      <span className="font-extrabold tracking-wide text-lg text-ui-text-heading">
        UpFler
      </span>
    </div>
  );
}

function SearchInspiration() {
  return (
    <div className="flex w-full px-3 py-3 items-center justify-center">
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-3.5 h-3.5 text-ui-text-muted" />
        </div>
        <input
          className="block w-full rounded-xl border border-ui-border bg-ui-surface-inset py-2 pl-9 pr-3 text-sm placeholder:text-ui-text-muted focus:border-ui-accent focus:outline-hidden transition-colors"
          type="text"
          placeholder="Search..."
        />
      </div>
    </div>
  );
}

function LeftSection() {
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationsStore((s) => s.fetchUnreadCount);
  const { pathname } = useLocation();

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, pathname]);

  return (
    <div className="h-full w-68 xl:w-74 shrink-0 flex flex-col rounded-2xl border border-ui-border bg-ui-surface shadow-2xs overflow-hidden">
      <LogoTitle />
      <SearchInspiration />
      <nav className="flex flex-col gap-1 px-3 py-1 flex-1 overflow-y-auto">
        <SideBarElement title="Home" link="/home" icon={<FaHome />} />
        <SideBarElement title="Your Habits" link="/habits" icon={<FaLeaf />} />
        <SideBarElement title="Tasks" link="/tasks" icon={<FaTasks />} />
        <SideBarElement
          title="Notifications"
          link="/notifications"
          icon={<FaBell />}
          count={unreadCount}
        />
        <SideBarElement
          title="Leaderboards"
          link="/leaderboards"
          icon={<FaTrophy />}
        />
        <SideBarElement title="Saved" link="/saved" icon={<FaBookmark />} />
        <SideBarElement
          title="Progress"
          link="/progress"
          icon={<FaChartLine />}
        />
        <SideBarElement
          title="Timer"
          link="/timer"
          icon={<FaClock />}
        />
        <SideBarElement
          title="Learnings"
          link="/learnings"
          icon={<FaLightbulb />}
        />
        <SideBarElement title="You" link="/you" icon={<FaUser />} />
      </nav>

      {/* Bottom Profile Dock */}
      <div className="flex flex-col p-3 border-t border-ui-border bg-ui-surface mt-auto shrink-0">
        <ProfileElement />
      </div>
    </div>
  );
}

export default LeftSection;

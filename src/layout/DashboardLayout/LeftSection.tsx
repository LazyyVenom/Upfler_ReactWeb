import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import {
  FaHome,
  FaBell,
  FaLeaf,
  // FaTrophy,
  FaBookmark,
  FaChartLine,
  FaTasks,
  FaUser,
  FaClock,
  FaLightbulb,
  FaPaw,
} from "react-icons/fa";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { IoClose } from "react-icons/io5";

function LogoTitle({ onClose }: { onClose?: () => void }) {
  const theme = useThemeStore((s) => s.theme);
  return (
    <div className="flex w-full py-4 px-5 items-center justify-between gap-3 text-ui-text text-base border-b border-ui-border bg-ui-surface shrink-0">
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
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="p-1.5 -mr-1.5 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
        >
          <IoClose size={18} />
        </button>
      )}
    </div>
  );
}

interface LeftSectionProps {
  className?: string;
  onClose?: () => void;
}

function LeftSection({
  className = "hidden lg:flex h-full w-64 xl:w-74 shrink-0",
  onClose,
}: LeftSectionProps) {
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationsStore((s) => s.fetchUnreadCount);
  const { pathname } = useLocation();
  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, pathname]);

  return (
    <div
      onClick={(e) => {
        if (onClose && (e.target as HTMLElement).closest("a")) onClose();
      }}
      className={`${className} flex-col rounded-2xl border border-ui-border bg-ui-surface shadow-2xs overflow-hidden`}
    >
      <LogoTitle onClose={onClose} />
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
        {/* Leaderboards disabled for now
        <SideBarElement
          title="Leaderboards"
          link="/leaderboards"
          icon={<FaTrophy />}
        /> */}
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
        <SideBarElement title="Pets" link="/pets" icon={<FaPaw />} />
        <SideBarElement title="You" link="/you" icon={<FaUser />} />
      </nav>

      <div className="flex flex-col p-3 border-t border-ui-border bg-ui-surface mt-auto shrink-0">
        <ProfileElement />
      </div>
    </div>
  );
}

export default LeftSection;

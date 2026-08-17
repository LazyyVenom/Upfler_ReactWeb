import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import {
  FaSearch,
  FaHome,
  FaUsers,
  FaBell,
  FaLeaf,
  FaStar,
  FaTrophy,
  FaBookmark,
  FaBookOpen,
  FaTasks,
  FaCog,
} from "react-icons/fa";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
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
          className="block w-full rounded-xl border border-ui-border bg-ui-surface-inset py-2 pl-9 pr-3 text-xs placeholder-ui-text-muted focus:border-ui-accent focus:outline-hidden transition-colors"
          type="text"
          placeholder="Search..."
        />
      </div>
    </div>
  );
}

function LeftSection() {
  return (
    <div className="h-full w-60 xl:w-64 shrink-0 flex flex-col rounded-2xl border border-ui-border bg-ui-surface shadow-2xs overflow-hidden">
      <LogoTitle />
      <SearchInspiration />
      <nav className="flex flex-col gap-1 px-3 py-1 flex-1 overflow-y-auto">
        <SideBarElement title="Home" link="/dashboard" icon={<FaHome />} />
        <SideBarElement title="Your Habits" link="/habits" icon={<FaLeaf />} />
        <SideBarElement title="Tasks" link="/tasks" icon={<FaTasks />} />
        <SideBarElement
          title="Notifications"
          link="/notifications"
          icon={<FaBell />}
        />
        <SideBarElement title="Social" link="/social" icon={<FaUsers />} />
        <SideBarElement
          title="Leaderboards"
          link="/leaderboards"
          icon={<FaTrophy />}
        />
        <SideBarElement title="Saved" link="/saved" icon={<FaBookmark />} />
        <SideBarElement
          title="Learnings"
          link="/learnings"
          icon={<FaBookOpen />}
        />
        <SideBarElement title="Upgrade" link="/upgrade" icon={<FaStar />} />
        <SideBarElement
          title="Preferences"
          link="/preferences"
          icon={<FaCog />}
        />
      </nav>

      {/* Bottom Profile Dock */}
      <div className="flex flex-col p-3 border-t border-ui-border bg-ui-surface mt-auto">
        <ProfileElement />
      </div>
    </div>
  );
}

export default LeftSection;

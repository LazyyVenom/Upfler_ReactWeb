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
} from "react-icons/fa";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";

function LogoTitle() {
  const theme = useThemeStore((s) => s.theme);
  return (
    <div className="flex w-full py-4 items-center gap-3 text-ui-text text-lg justify-center border-b border-ui-border-subtle bg-ui-surface transition-colors duration-200">
      <img
        src={theme === "dark" ? upflerIconLight : upflerIconDark}
        alt="UpFler Logo"
        width={30}
        height={30}
        className="rounded-lg shadow-xs"
      />
      <span className="font-bold tracking-wide">UpFler</span>
    </div>
  );
}

function SearchInspiration() {
  return (
    <div className="flex w-full py-4 items-center justify-center">
      <div className="relative w-11/12 max-w-md">
        <div className="absolute inset-y-0 left-1 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-4 h-4 text-ui-text-faded" />
        </div>
        <input
          className="block w-full rounded-full border border-ui-border-bold bg-ui-surface-inset py-2 pl-10 pr-4 text-sm placeholder-ui-text-faded focus:border-ui-text-muted focus:outline-none"
          type="text"
          placeholder="Search Inspiration"
        />
      </div>
    </div>
  );
}

function LeftSection() {
  return (
    <div className="h-full w-64 shrink-0 flex flex-col border border-ui-border-subtle bg-ui-surface transition-colors duration-200">
      <LogoTitle />
      <SearchInspiration />
      <nav className="flex flex-col gap-1 px-2 py-2 flex-1">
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
      </nav>
      <div className="flex flex-col px-2 pb-4 mt-auto items-end w-full">
        <ProfileElement />
      </div>
      <div className="flex flex-col items-center gap-3 pb-4">
        <AccentPicker className="px-2" />
        <ThemeToggle />
      </div>
    </div>
  );
}

export default LeftSection;

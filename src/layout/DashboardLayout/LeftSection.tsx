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
  FaGem,
} from "react-icons/fa";
import SideBarElement from "@/layout/DashboardLayout/SideBarElement";
import { useThemeStore } from "@/shared/store/themeStore";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import ProfileElement from "@/layout/DashboardLayout/ProfileElement";
import { useTreasureStore } from "@/features/treasure/store/treasureStore";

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

function LeftSection() {
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationsStore((s) => s.fetchUnreadCount);
  const { pathname } = useLocation();
  const chestCounts = useTreasureStore((s) => s.chestCounts);
  const canClaimDaily = useTreasureStore((s) => s.canClaimDaily);
  const fetchTreasure = useTreasureStore((s) => s.fetchTreasure);
  const chestsReady =
    Object.values(chestCounts).reduce((sum, n) => sum + n, 0) +
    (canClaimDaily ? 1 : 0);

  useEffect(() => {
    void fetchTreasure();
  }, [fetchTreasure]);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, pathname]);

  return (
    <div className="h-full w-68 xl:w-74 shrink-0 flex flex-col rounded-2xl border border-ui-border bg-ui-surface shadow-2xs overflow-hidden">
      <LogoTitle />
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
        <SideBarElement
          title="Treasures"
          link="/treasures"
          icon={<FaGem />}
          count={chestsReady}
        />
        <SideBarElement title="You" link="/you" icon={<FaUser />} />
      </nav>

      <div className="flex flex-col p-3 border-t border-ui-border bg-ui-surface mt-auto shrink-0">
        <ProfileElement />
      </div>
    </div>
  );
}

export default LeftSection;

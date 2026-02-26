import logoSmall from "../../assets/logo_small.png";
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
import SideBarElement from "./SideBarElement";
import { useThemeStore } from "../../store/themeStore";
import { useAccentColor } from "../../store/accentColorStore";
import ProfileElement from "./ProfileElement";

function LogoTitle() {
  return (
    <div className="flex w-full py-4 items-center gap-3 text-zinc-800 dark:text-zinc-100 text-lg justify-center border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
      <img
        src={logoSmall}
        alt="Loa_Logo"
        width={30}
        height={30}
        className="rounded-full"
      />
      <span className="tracking-wide">Lore Of Ambition</span>
    </div>
  );
}

function SearchInspiration() {
  return (
    <div className="flex w-full py-4 items-center justify-center">
      <div className="relative w-11/12 max-w-md">
        <div className="absolute inset-y-0 left-1 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-4 h-4 text-zinc-400 dark:text-zinc-300" />
        </div>
        <input
          className="block w-full rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 py-2 pl-10 pr-4 text-sm text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-400 focus:border-zinc-400 dark:focus:border-zinc-500 focus:outline-none"
          type="text"
          placeholder="Search Inspiration"
        />
      </div>
    </div>
  );
}

function LeftSection() {
  const { toggleTheme } = useThemeStore();
  const accent = useAccentColor((state) => state.accent);
  const toggleAccent = useAccentColor((state) => state.toggleAccent);

  return (
    <div className="h-full min-w-55 max-w-xs flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
      <LogoTitle />
      <div className="flex flex-col gap-2 px-4 py-2">
        <button
          onClick={toggleTheme}
          className="w-full py-2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-medium mb-1 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition"
        >
          test dark | light
        </button>
        <button
          onClick={toggleAccent}
          className={`w-full py-2 rounded font-medium transition ${accent === "rose" ? "bg-rose-200 text-rose-800 hover:bg-rose-300" : "bg-orange-200 text-orange-800 hover:bg-orange-300"}`}
        >
          test accent color
        </button>
      </div>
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
    </div>
  );
}

export default LeftSection;

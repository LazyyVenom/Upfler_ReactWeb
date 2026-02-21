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
  FaChartBar,
  FaUserCircle,
} from "react-icons/fa";
import SideBarElement from "./SideBarElement";
import { useThemeStore } from "../../store/themeStore";
import { useAccentColor } from "../../store/accentColorStore";

function LogoTitle() {
  return (
    <div className="flex w-full py-6 items-center gap-3 text-zinc-800 dark:text-zinc-100 text-lg justify-center border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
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
          <FaSearch className="w-5 h-5 text-zinc-400 dark:text-zinc-300" />
        </div>
        <input
          className="block w-full rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 py-2 pl-10 pr-4 text-md text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-400 focus:border-zinc-400 dark:focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-300 dark:focus:ring-zinc-600"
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
          Toggle Theme (temp)
        </button>
        <button
          onClick={toggleAccent}
          className={`w-full py-2 rounded font-medium transition ${accent === "rose" ? "bg-rose-200 text-rose-800 hover:bg-rose-300" : "bg-orange-200 text-orange-800 hover:bg-orange-300"}`}
        >
          Toggle Accent Color (temp)
        </button>
      </div>
      <SearchInspiration />
      <nav className="flex flex-col gap-1 px-2 py-2">
        <SideBarElement title="Home" link="/" icon={<FaHome />} />
        <SideBarElement title="Groups" link="/" icon={<FaUsers />} />
        <SideBarElement title="Notifications" link="/" icon={<FaBell />} />
        <SideBarElement title="Your Habits" link="/" icon={<FaLeaf />} />
        <SideBarElement title="Upgrade" link="/" icon={<FaStar />} />
        <SideBarElement title="Leaderboards" link="/" icon={<FaTrophy />} />
        <SideBarElement title="Saved" link="/" icon={<FaBookmark />} />
        <SideBarElement title="Learnings" link="/" icon={<FaBookOpen />} />
        <SideBarElement title="Tasks" link="/" icon={<FaTasks />} />
        <SideBarElement title="XP Bar" link="/" icon={<FaChartBar />} />
        <SideBarElement
          title="Profile & Stuff"
          link="/"
          icon={<FaUserCircle />}
        />
      </nav>
    </div>
  );
}

export default LeftSection;

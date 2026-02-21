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

function LogoTitle() {
  return (
    <div className="flex w-full py-6 items-center gap-3 text-zinc-800 dark:text-zinc-100 text-lg justify-center border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-colors duration-200">
      <img
        src={logoSmall}
        alt="Loa_Logo"
        width={30}
        height={30}
        className="rounded-full shadow"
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
          <FaSearch className="w-5 h-5 text-white/70" />
        </div>
        <input
          className="block w-full rounded-full border border-white/30 bg-transparent py-2 pl-10 pr-4 text-md text-white placeholder-white/60 focus:border-white focus:outline-none focus:ring-1 focus:ring-white"
          type="text"
          placeholder="Search Inspiration"
        />
      </div>
    </div>
  );
}

function LeftSection() {
  return (
    <div className="h-full min-w-55 max-w-xs flex flex-col shadow-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
      <LogoTitle />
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

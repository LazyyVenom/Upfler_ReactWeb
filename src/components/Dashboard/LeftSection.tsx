import logoSmall from "../../assets/logo_small.png";
import { FaSearch } from "react-icons/fa";
import SideBarElement from "./SideBarElement";

function LogoTitle() {
  return (
    <div className="flex w-full py-4 row items-center gap-2 text-white text-xl justify-center border">
      <img src={logoSmall} alt="Loa_Logo" width={25} height={25} />
      Lore Of Ambition
    </div>
  );
}

function SearchInspiration() {
  return (
    <div className="flex w-full py-4 items-center justify-center border border-white/20">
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
    <div className="border border-white h-full">
      <LogoTitle />
      <SearchInspiration />
      <SideBarElement title="Home" link="/" />
      <SideBarElement title="Groups" link="/" />
      <SideBarElement title="Notifications" link="/" />
      <SideBarElement title="Your Habits" link="/" />
      <SideBarElement title="Upgrade" link="/" />
      <SideBarElement title="Leaderboards" link="/" />
      <SideBarElement title="Saved" link="/" />
      <SideBarElement title="Learnings" link="/" />
      <SideBarElement title="Your Friends" link="/" />
      <SideBarElement title="XP Bar" link="/" />
      <SideBarElement title="Profile & Stuff" link="/" />
    </div>
  );
}

export default LeftSection;

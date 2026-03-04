import React from "react";
import { NavLink } from "react-router-dom";

interface SideBarElementProp {
  title: string;
  link: string;
  icon?: React.ReactNode;
}

function SideBarElement({ title, link, icon }: SideBarElementProp) {
  return (
    <NavLink
      to={link}
      className={({ isActive }) =>
        `flex w-full items-center gap-3 text-base px-4 py-2 rounded-lg transition-colors focus:outline-none ` +
        (isActive
          ? "dark:text-zinc-800 text-zinc-100 dark:bg-zinc-200 bg-zinc-700"
          : "text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 hover:dark:bg-zinc-700")
      }
      tabIndex={0}
    >
      {icon && <span className={`text-lg flex items-center`}>{icon}</span>}
      <span>{title}</span>
    </NavLink>
  );
}

export default SideBarElement;

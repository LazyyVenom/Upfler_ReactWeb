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
        `flex w-full items-center gap-3 text-lg px-4 py-2 rounded-lg transition-colors focus:outline-none ` +
        (isActive
          ? "text-ui-accent-contrast bg-ui-accent"
          : "text-ui-text hover:bg-ui-active")
      }
      tabIndex={0}
    >
      {icon && <span className={`text-lg flex items-center`}>{icon}</span>}
      <span>{title}</span>
    </NavLink>
  );
}

export default SideBarElement;

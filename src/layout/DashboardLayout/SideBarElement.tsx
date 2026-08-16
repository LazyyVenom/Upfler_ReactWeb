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
        `flex w-full items-center gap-3 text-sm px-3.5 py-2.5 rounded-xl transition-all font-medium cursor-pointer ` +
        (isActive
          ? "text-ui-accent-contrast bg-ui-accent font-semibold shadow-xs"
          : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover")
      }
      tabIndex={0}
    >
      {icon && <span className="text-base shrink-0">{icon}</span>}
      <span className="truncate">{title}</span>
    </NavLink>
  );
}

export default SideBarElement;

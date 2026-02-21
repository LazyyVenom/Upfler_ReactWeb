import React from "react";

interface SideBarElementProp {
  title: string;
  link: string;
  icon?: React.ReactNode;
}

function SideBarElement({ title, link, icon }: SideBarElementProp) {
  return (
    <a
      href={link}
      className="flex w-full items-center gap-3 text-white text-base px-4 py-2 rounded-lg transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700 focus:bg-zinc-200 dark:focus:bg-zinc-800 focus:outline-none"
      tabIndex={0}
    >
      {icon && <span className="text-lg flex items-center">{icon}</span>}
      <span>{title}</span>
    </a>
  );
}

export default SideBarElement;

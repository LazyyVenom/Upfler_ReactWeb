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
      className={`flex w-full items-center gap-3 text-zinc-800 dark:text-zinc-100 text-base px-4 py-2 rounded-lg transition-colors focus:outline-none hover:bg-zinc-200 hover:dark:bg-zinc-700`}
      tabIndex={0}
    >
      {icon && <span className={`text-lg flex items-center`}>{icon}</span>}
      <span>{title}</span>
    </a>
  );
}

export default SideBarElement;

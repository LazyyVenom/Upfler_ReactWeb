import type { ReactNode } from "react";

interface MainSectionWrapperProps {
  heading: string;
  children: ReactNode;
}

function MainSectionWrapper({ heading, children }: MainSectionWrapperProps) {
  return (
    <div className="flex flex-col w-[95%] items-start p-6 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 m-6 transition-colors duration-200">
      <div className="text-2xl font-bold p-4 text-zinc-800 dark:text-zinc-100">
        {heading}
      </div>
      <div className="w-full px-4 pb-4">{children}</div>
    </div>
  );
}

export default MainSectionWrapper;

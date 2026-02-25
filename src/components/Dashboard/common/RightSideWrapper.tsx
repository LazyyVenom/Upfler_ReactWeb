import type { ReactNode } from "react";

interface RightSideWrapperProps {
  heading: string;
  children: ReactNode;
}

function RightSideWrapper({ heading, children }: RightSideWrapperProps) {
  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        {heading}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

export default RightSideWrapper;

import LeftSection from "../components/Dashboard/LeftSection";
import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right: ReactNode;
}

function DashboardLayout({ main, right }: Props) {
  return (
    <div className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 min-h-screen flex">
      <div className="w-[15%]" />
      <div className="w-[70%] flex h-screen">
        <div className="w-[20%] h-full">
          <LeftSection />
        </div>
        <div className="w-[55%] h-full overflow-y-auto">
          <div className="flex flex-col gap-2 h-full bg-white dark:bg-zinc-900 transition-colors duration-200">
            {main}
          </div>
        </div>
        <div className="w-[25%] h-full">
          <div className="h-full p-4 flex flex-col gap-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
            {right}
          </div>
        </div>
      </div>
      <div className="w-[15%]" />
    </div>
  );
}

export default DashboardLayout;

import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right: ReactNode;
}

function DashboardBase({ main, right }: Props) {
  return (
    <>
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
    </>
  );
}

export default DashboardBase;
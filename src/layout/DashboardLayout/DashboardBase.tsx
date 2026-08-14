import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right: ReactNode;
}

function DashboardBase({ main, right }: Props) {
  return (
    <>
      <div className="flex-1 min-w-0 h-full overflow-y-auto">
        <div className="flex flex-col gap-2 h-full bg-ui-surface transition-colors duration-200">
          {main}
        </div>
      </div>
      <div className="w-[40%] shrink-0 h-full overflow-y-auto">
        <div className="min-h-full p-4 flex flex-col border border-ui-border-subtle bg-ui-surface transition-colors duration-200">
          {right}
        </div>
      </div>
    </>
  );
}

export default DashboardBase;

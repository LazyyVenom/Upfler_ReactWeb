import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right?: ReactNode;
}

function DashboardBase({ main, right }: Props) {
  return (
    <div className="w-full lg:flex-1 min-w-0 lg:h-full flex flex-col lg:flex-row gap-3.5 lg:gap-4.5 lg:overflow-hidden">
      <main className="w-full lg:flex-1 min-w-0 lg:h-full rounded-2xl border border-ui-border bg-ui-surface lg:overflow-y-auto shadow-2xs p-4 sm:p-5 flex flex-col gap-4">
        {main}
      </main>

      {right && (
        <aside className="w-full lg:w-76 xl:w-88 shrink-0 lg:h-full rounded-2xl border border-ui-border bg-ui-surface p-4 flex flex-col gap-4 shadow-2xs lg:overflow-y-auto">
          {right}
        </aside>
      )}
    </div>
  );
}

export default DashboardBase;

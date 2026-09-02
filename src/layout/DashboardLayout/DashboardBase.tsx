import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right?: ReactNode;
}

function DashboardBase({ main, right }: Props) {
  return (
    <div className="flex-1 min-w-0 h-full flex gap-3.5 lg:gap-4.5 overflow-hidden">
      {/* Middle Partition: Main Feed & Content */}
      <main className="flex-1 min-w-0 h-full rounded-2xl border border-ui-border bg-ui-surface overflow-y-auto shadow-2xs p-4 sm:p-5 flex flex-col gap-4">
        {main}
      </main>

      {/* Right Partition: Widgets Sidebar (Optional) */}
      {right && (
        <aside className="w-80 xl:w-88 shrink-0 h-full rounded-2xl border border-ui-border bg-ui-surface p-4 flex flex-col gap-4 shadow-2xs overflow-y-auto">
          {right}
        </aside>
      )}
    </div>
  );
}

export default DashboardBase;

import type { ReactNode } from "react";

interface Props {
  main: ReactNode;
  right?: ReactNode;
  fillViewport?: boolean;
}

function DashboardBase({ main, right, fillViewport = false }: Props) {
  return (
    <div className="w-full lg:flex-1 min-w-0 lg:h-full flex flex-col lg:flex-row lg:gap-4.5 lg:overflow-hidden">
      <main className={`${right && fillViewport ? "max-lg:min-h-dvh " : ""}w-full lg:flex-1 min-w-0 lg:h-full lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface lg:overflow-y-auto lg:shadow-2xs px-4 pt-4 pb-6 sm:px-6 lg:p-5 flex flex-col gap-4`}>
        {main}
      </main>

      {right && (
        <aside className="w-full lg:w-76 xl:w-88 shrink-0 lg:h-full border-t border-ui-border lg:rounded-2xl lg:border lg:bg-ui-surface px-4 pt-5 pb-6 sm:px-6 lg:p-4 flex flex-col gap-4 lg:shadow-2xs lg:overflow-y-auto">
          {right}
        </aside>
      )}
    </div>
  );
}

export default DashboardBase;

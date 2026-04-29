import type { ReactNode } from "react";

interface MainSectionWrapperProps {
  heading: string;
  children: ReactNode;
}

function MainSectionWrapper({ heading, children }: MainSectionWrapperProps) {
  return (
    <div className="flex flex-col w-[95%] items-start p-6 rounded-2xl border border-ui-border bg-ui-surface-raised m-6 transition-colors duration-200">
      <div className="text-2xl font-bold p-4 text-ui-text">
        {heading}
      </div>
      <div className="w-full px-4 pb-4">{children}</div>
    </div>
  );
}

export default MainSectionWrapper;

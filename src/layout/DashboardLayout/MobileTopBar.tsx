import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Brand } from "@/shared/components/Brand";

interface MobileTopBarProps {
  homeHref: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

function MobileTopBar({ homeHref, leading, trailing, className = "lg:hidden" }: MobileTopBarProps) {
  return (
    <header
      className={`${className} sticky top-0 z-30 w-full shrink-0 border-b border-ui-border bg-ui-base/85 backdrop-blur-xl pt-safe`}
    >
      <div className="h-13 px-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex items-center justify-start min-w-0">{leading}</div>
        <Link to={homeHref} className="shrink-0">
          <Brand />
        </Link>
        <div className="flex items-center justify-end gap-1 min-w-0">{trailing}</div>
      </div>
    </header>
  );
}

export default MobileTopBar;

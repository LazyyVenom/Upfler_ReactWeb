import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useThemeStore } from "@/shared/store/themeStore";

interface MobileTopBarProps {
  homeHref: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

function MobileTopBar({ homeHref, leading, trailing, className = "lg:hidden" }: MobileTopBarProps) {
  const theme = useThemeStore((s) => s.theme);

  return (
    <header
      className={`${className} sticky top-0 z-30 w-full shrink-0 border-b border-ui-border bg-ui-base/85 backdrop-blur-xl pt-safe`}
    >
      <div className="h-13 px-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex items-center justify-start min-w-0">{leading}</div>
        <Link to={homeHref} className="flex items-center gap-2 shrink-0">
          <img
            src={theme === "dark" ? upflerIconLight : upflerIconDark}
            alt="UpFler Logo"
            width={22}
            height={22}
            className="rounded-md"
          />
          <span className="font-extrabold tracking-wide text-sm text-ui-text-heading">UpFler</span>
        </Link>
        <div className="flex items-center justify-end gap-1 min-w-0">{trailing}</div>
      </div>
    </header>
  );
}

export default MobileTopBar;

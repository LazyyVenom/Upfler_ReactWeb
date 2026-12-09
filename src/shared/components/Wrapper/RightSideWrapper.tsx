import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FaEdit } from "react-icons/fa";

interface RightSideWrapperProps {
  heading: ReactNode;
  count?: ReactNode;
  actions?: ReactNode;
  is_owner?: boolean;
  edit_redirect?: string;
  children: ReactNode;
  maxHeight?: string;
  className?: string;
}

function RightSideWrapper({
  heading,
  count,
  actions,
  children,
  is_owner,
  edit_redirect,
  maxHeight = "max-h-72",
  className = "",
}: RightSideWrapperProps) {
  return (
    <div
      className={`w-full flex flex-col items-start lg:p-3.5 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface-raised transition-colors lg:hover:border-ui-border-bold lg:shadow-2xs ${className}`}
    >
      <div className="flex items-center justify-between w-full mb-2.5 shrink-0">
        <h3 className="text-[15px] lg:text-sm font-semibold text-ui-text-heading tracking-tight flex items-center gap-2">
          {typeof heading === "string" ? <span>{heading}</span> : heading}
          {count !== undefined && count !== null && (
            <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-ui-surface-overlay/70 border border-ui-border/80 text-ui-text-muted tabular-nums">
              {count}
            </span>
          )}
        </h3>
        <div className="flex items-center gap-1.5">
          {actions}
          {is_owner && edit_redirect && (
            <Link
              to={edit_redirect}
              title="Edit"
              aria-label="Edit"
              className="text-ui-text-muted hover:text-ui-text transition-colors p-1"
            >
              <FaEdit size={12} />
            </Link>
          )}
        </div>
      </div>
      <div
        className={`w-full ${
          maxHeight && maxHeight !== "none"
            ? `${maxHeight} max-lg:max-h-none overflow-y-auto max-lg:overflow-visible lg:pr-1 flex flex-col gap-1.5`
            : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default RightSideWrapper;

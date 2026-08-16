import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FaEdit } from "react-icons/fa";

interface RightSideWrapperProps {
  heading: string;
  is_owner?: boolean;
  edit_redirect?: string;
  children: ReactNode;
}

function RightSideWrapper({
  heading,
  children,
  is_owner,
  edit_redirect,
}: RightSideWrapperProps) {
  return (
    <div className="w-full flex flex-col items-start p-4 rounded-2xl border border-ui-border bg-ui-surface-raised transition-all hover:border-ui-border-bold shadow-2xs">
      <div className="flex items-center justify-between w-full mb-3">
        <h3 className="text-sm font-bold text-ui-text-heading tracking-tight">
          {heading}
        </h3>
        {is_owner && edit_redirect && (
          <Link
            to={edit_redirect}
            title="Edit"
            aria-label="Edit"
            className="text-ui-text-muted hover:text-ui-text transition-colors p-1"
          >
            <FaEdit size={13} />
          </Link>
        )}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

export default RightSideWrapper;

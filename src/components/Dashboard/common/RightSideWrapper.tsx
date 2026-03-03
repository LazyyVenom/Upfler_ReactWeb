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
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 mb-4 transition-colors duration-200">
      <div className="flex items-center justify-between w-full mb-2">
        <div className="text-lg text-zinc-800 dark:text-zinc-100">
          {heading}
        </div>
        {is_owner && edit_redirect && (
          <Link
            to={edit_redirect}
            title="Edit"
            aria-label="Edit"
            className="transition"
          >
            <FaEdit size={14} />
          </Link>
        )}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

export default RightSideWrapper;

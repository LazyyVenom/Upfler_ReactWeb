import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/shared/components/Badge";
import LearningTakeaway from "./LearningTakeaway";
import { formatLearningDate } from "../utils/formatLearningDate";

interface LearningCardProps {
  id: string;
  title: string;
  takeaway?: string | null;
  category?: string | null;
  createdAt: string;
  actions?: ReactNode;
  clamp?: boolean;
  flush?: boolean;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest("a, button, input, textarea, label, [role=dialog]"))
  );
}

function LearningCard({
  id,
  title,
  takeaway,
  category,
  createdAt,
  actions,
  clamp = false,
  flush = false,
}: LearningCardProps) {
  const navigate = useNavigate();
  const path = `/l/${id}`;

  const handleClick = (e: React.MouseEvent) => {
    if (isInteractiveTarget(e.target)) return;
    if (window.getSelection()?.toString()) return;
    navigate(path);
  };

  return (
    <div
      onClick={handleClick}
      className={`p-4 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all flex flex-col gap-2 shadow-2xs group cursor-pointer ${
        flush
          ? "max-lg:px-0 max-lg:rounded-none max-lg:border-0 max-lg:border-b max-lg:last:border-b-0 max-lg:bg-transparent max-lg:shadow-none"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <Link
            to={path}
            className="font-semibold text-sm sm:text-base text-ui-text-heading hover:text-ui-accent transition-colors"
          >
            {title}
          </Link>
          {category && (
            <Badge variant="default" size="xs">
              #{category}
            </Badge>
          )}
        </div>
        {actions}
      </div>
      <LearningTakeaway takeaway={takeaway} clamp={clamp} />
      <span className="text-[11px] text-ui-text-faded pt-0.5">
        Saved {formatLearningDate(createdAt)}
      </span>
    </div>
  );
}

export default LearningCard;

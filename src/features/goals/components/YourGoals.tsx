import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useGoalsStore } from "@/features/goals/store/goalsStore";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { FaTrophy, FaPlus } from "react-icons/fa";
import { CardItem } from "@/shared/components/Card";

export const YourGoalsChild: React.FC = () => {
  const goals = useGoalsStore((s) => s.goals);
  const loading = useGoalsStore((s) => s.loading);
  const error = useGoalsStore((s) => s.error);
  const fetchGoals = useGoalsStore((s) => s.fetchGoals);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  if (loading) {
    return <div className="text-xs text-ui-text-faded py-2">Loading goals...</div>;
  }

  if (error) {
    return <div className="text-xs text-ui-danger py-2">{error}</div>;
  }

  if (goals.length === 0) {
    return (
      <div className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-ui-border/70 bg-ui-surface/60 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FaTrophy size={11} className="text-ui-accent shrink-0" />
          <span className="text-xs text-ui-text-muted truncate">
            No long-term goals set
          </span>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-ui-surface-raised hover:bg-ui-hover border border-ui-border text-ui-text hover:text-ui-accent text-[11px] font-semibold shrink-0 transition-colors shadow-2xs"
        >
          <FaPlus size={8} className="text-ui-accent" />
          <span>Add</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      {goals.map((goal) => (
        <CardItem
          to="/tasks"
          key={goal.id}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <FaTrophy className="text-ui-accent shrink-0 text-xs" />
            <span
              className="text-xs font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate"
              title={goal.title}
            >
              {goal.title}
            </span>
          </div>
          {goal.publishing_type && (
            <PublishingTypeBadge publishing_type={goal.publishing_type} />
          )}
        </CardItem>
      ))}
    </div>
  );
};

function YourGoals() {
  const goals = useGoalsStore((s) => s.goals);

  return (
    <RightSideWrapper
      children={<YourGoalsChild />}
      heading="Goals You Mentioned"
      count={goals.length > 0 ? goals.length : undefined}
      edit_redirect="/tasks"
      is_owner={true}
    />
  );
}

export default YourGoals;

import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useGoalsStore } from "@/features/goals/store/goalsStore";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { FaTrophy, FaPlus } from "react-icons/fa";

const YourGoalsChild: React.FC = () => {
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
      <div className="w-full flex items-center justify-between p-2.5 rounded-xl border border-ui-border bg-ui-surface gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-ui-accent-muted border border-ui-accent/20 flex items-center justify-center text-ui-accent shrink-0">
            <FaTrophy size={12} />
          </div>
          <span className="text-xs font-medium text-ui-text-muted truncate">
            No long-term goals set
          </span>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ui-surface-raised hover:bg-ui-hover border border-ui-border text-ui-text hover:text-ui-accent text-xs font-semibold shrink-0 transition-colors shadow-2xs"
        >
          <FaPlus size={9} className="text-ui-accent" />
          <span>Add Goal</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-2">
      {goals.map((goal) => (
        <div
          key={goal.id}
          className="flex items-center justify-between p-3 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-all text-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <FaTrophy className="text-ui-warning shrink-0 text-sm" />
            <span className="font-medium text-ui-text-heading truncate">
              {goal.title}
            </span>
          </div>
          {goal.publishing_type && (
            <PublishingTypeBadge publishing_type={goal.publishing_type} />
          )}
        </div>
      ))}
    </div>
  );
};

function YourGoals() {
  return (
    <RightSideWrapper
      children={<YourGoalsChild />}
      heading="Goals You Mentioned"
    />
  );
}

export default YourGoals;

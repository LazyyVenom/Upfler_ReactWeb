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
      <div className="flex flex-col items-center justify-center p-4 text-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface">
        <div className="w-9 h-9 rounded-xl bg-ui-surface-raised border border-ui-border flex items-center justify-center text-ui-text-muted">
          <FaTrophy className="text-base text-ui-warning" />
        </div>
        <div className="text-sm text-ui-text-muted">
          No long-term goals set yet.
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ui-bold text-ui-text-inverse text-sm font-semibold hover:opacity-90 transition-all shadow-2xs"
        >
          <FaPlus className="text-xs" />
          <span>Set a Goal</span>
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

import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect, useState } from "react";
import { useGoalsStore, type GoalResponse } from "@/features/goals/store/goalsStore";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { FaTrophy, FaPlus, FaEdit } from "react-icons/fa";
import { CardItem } from "@/shared/components/Card";
import { EmptyRow } from "@/shared/components/EmptyRow";
import GoalModal from "./GoalModal";
import { FailureInline } from "@/shared/components/Failure";

interface GoalRowProps {
  goal: GoalResponse;
  onEdit: (goal: GoalResponse) => void;
}

const GoalRow: React.FC<GoalRowProps> = ({ goal, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = !!(goal.description || goal.quote);

  return (
    <CardItem mobileRow className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => hasDetails && setExpanded((v) => !v)}
          aria-expanded={hasDetails ? expanded : undefined}
          className={`flex items-center gap-2.5 min-w-0 flex-1 text-left ${hasDetails ? "cursor-pointer" : "cursor-default"}`}
        >
          <FaTrophy className="text-ui-accent shrink-0 text-xs" />
          <span
            className="text-sm lg:text-xs font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate"
            title={goal.title}
          >
            {goal.title}
          </span>
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          <PublishingTypeBadge publishing_type={goal.publishing_type} />
          <button
            type="button"
            onClick={() => onEdit(goal)}
            title="Edit goal"
            aria-label="Edit goal"
            className="p-1 text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer"
          >
            <FaEdit size={11} />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="flex flex-col gap-1 pl-5 text-xs">
          {goal.description && (
            <p className="text-ui-text-secondary whitespace-pre-line break-words">
              {goal.description}
            </p>
          )}
          {goal.quote && (
            <p className="text-ui-text-muted italic break-words">"{goal.quote}"</p>
          )}
        </div>
      )}
    </CardItem>
  );
};

interface YourGoalsChildProps {
  onEdit: (goal: GoalResponse) => void;
}

const YourGoalsChild: React.FC<YourGoalsChildProps> = ({ onEdit }) => {
  const goals = useGoalsStore((s) => s.goals);
  const loading = useGoalsStore((s) => s.loading);
  const error = useGoalsStore((s) => s.error);
  const fetchGoals = useGoalsStore((s) => s.fetchGoals);
  const ensureGoals = useGoalsStore((s) => s.ensureGoals);

  useEffect(() => {
    void ensureGoals();
  }, [ensureGoals]);

  if (loading && goals.length === 0) {
    return <SkeletonList count={2} lines={2} />;
  }

  if (error) {
    return <FailureInline compact error={error} onRetry={() => void fetchGoals()} />;
  }

  if (goals.length === 0) {
    return (
      <EmptyRow icon={<FaTrophy size={12} />} text="No goals yet" />
    );
  }

  return (
    <div className="w-full flex flex-col lg:gap-1.5">
      {goals.map((goal) => (
        <GoalRow key={goal.id} goal={goal} onEdit={onEdit} />
      ))}
    </div>
  );
};

function YourGoals() {
  const goals = useGoalsStore((s) => s.goals);
  const [modal, setModal] = useState<{ goal: GoalResponse | null } | null>(null);

  return (
    <>
      <RightSideWrapper
        heading="Goals"
        count={goals.length > 0 ? goals.length : undefined}
        actions={
          <button
            type="button"
            onClick={() => setModal({ goal: null })}
            title="Add goal"
            aria-label="Add goal"
            className="relative text-ui-text-muted hover:text-ui-text transition-colors p-1 cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:content-[''] pointer-coarse:after:-inset-3"
          >
            <FaPlus size={11} />
          </button>
        }
      >
        <YourGoalsChild onEdit={(goal) => setModal({ goal })} />
      </RightSideWrapper>
      {modal && (
        <GoalModal
          key={modal.goal?.id ?? "new"}
          goal={modal.goal}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}

export default YourGoals;

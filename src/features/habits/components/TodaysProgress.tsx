import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import HabitProgressItem from "@/features/habits/components/HabitProgressItem";
import { FaPlus, FaBullseye } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";

const TodaysProgressChild: React.FC = () => {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const loading = useUserHabitDataStore((s) => s.loading);
  const error = useUserHabitDataStore((s) => s.error);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  if (loading && (!user_habits || user_habits.length === 0)) {
    return (
      <SkeletonList count={3} lines={2} />
    );
  }
  if (error) {
    return <FailureInline compact error={error} onRetry={() => void fetchUserHabit()} />;
  }

  if (!user_habits || user_habits.length === 0) {
    return (
      <div className="w-full flex items-center justify-between p-2.5 rounded-xl border border-ui-border bg-ui-surface gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent shrink-0">
            <FaBullseye size={12} />
          </div>
          <span className="text-xs font-medium text-ui-text-muted truncate">
            No habits adopted yet
          </span>
        </div>
        <Link
          to="/habits"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ui-surface-raised hover:bg-ui-hover border border-ui-border text-ui-text hover:text-ui-accent text-xs font-semibold shrink-0 transition-colors shadow-2xs"
        >
          <FaPlus size={9} className="text-ui-accent" />
          <span>Adopt</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      {user_habits.map((habit) => (
        <HabitProgressItem
          key={habit.template_id}
          href={`/habits/${habit.template_id}`}
          name={habit.name}
          value={habit.value}
          target_value={habit.target_value}
          unit_abbreviation={habit.unit_abbreviation ?? ""}
          streak={habit.streak}
          target_type={habit.target_type}
          publishing_type={habit.publishing_type}
        />
      ))}
    </div>
  );
};

function TodaysProgress() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const totalCount = user_habits?.length ?? 0;
  const completedCount =
    user_habits?.filter((h) => h.target_value > 0 && h.value >= h.target_value)
      .length ?? 0;

  return (
    <RightSideWrapper
      children={<TodaysProgressChild />}
      heading="Today's Progress"
      count={totalCount > 0 ? `${completedCount}/${totalCount}` : undefined}
      edit_redirect="/habits"
      is_owner={true}
    />
  );
}

export default TodaysProgress;

import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import HabitProgressItem from "@/features/habits/components/HabitProgressItem";
import { FaPlus, FaBullseye } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";
import { EmptyRow } from "@/shared/components/EmptyRow";

const TodaysProgressChild: React.FC = () => {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const loading = useUserHabitDataStore((s) => s.loading);
  const error = useUserHabitDataStore((s) => s.error);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const ensureUserHabit = useUserHabitDataStore((s) => s.ensureUserHabit);

  useEffect(() => {
    void ensureUserHabit();
  }, [ensureUserHabit]);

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
      <EmptyRow
        icon={<FaBullseye size={13} />}
        text="No habits adopted yet"
        action={
          <Link
            to="/habits"
            className="inline-flex items-center gap-1.5 h-9 lg:h-auto px-3.5 lg:px-2.5 lg:py-1 rounded-full lg:rounded-lg bg-ui-bold lg:bg-ui-surface-raised text-ui-text-inverse lg:text-ui-text lg:border lg:border-ui-border lg:hover:bg-ui-hover lg:hover:text-ui-accent text-sm lg:text-xs font-semibold transition-colors"
          >
            <FaPlus size={10} className="lg:text-ui-accent" />
            <span>Adopt</span>
          </Link>
        }
      />
    );
  }

  return (
    <div className="w-full flex flex-col lg:gap-1.5">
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

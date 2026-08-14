import React, { useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { PublishingType } from "@/shared/types/publishing_types";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";

function ProgressBar({
  value,
  required_value,
}: {
  value: number;
  required_value: number;
}) {
  const percent =
    required_value > 0 ? Math.min((value / required_value) * 100, 100) : 0;
  return (
    <div className="w-full bg-ui-active rounded h-2 mt-1 mb-2">
      <div
        className="bg-ui-bold h-2 rounded"
        style={{ width: `${percent}%`, transition: "width 0.3s" }}
      />
    </div>
  );
}

export function ProgressItem({
  name,
  value,
  target_value,
  unit_abbreviation,
  publishing_type,
}: {
  name: string;
  value: number;
  target_value: number;
  unit_abbreviation: string;
  publishing_type?: PublishingType | null;
}) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium">{name}</span>
          {publishing_type && (
            <PublishingTypeBadge publishing_type={publishing_type} />
          )}
        </div>
        <span className="text-xs text-ui-text-muted">
          {value} / {target_value} {unit_abbreviation}
        </span>
      </div>
      <ProgressBar value={value} required_value={target_value} />
    </div>
  );
}

const TodaysProgressChild: React.FC = () => {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const loading = useUserHabitDataStore((s) => s.loading);
  const error = useUserHabitDataStore((s) => s.error);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  if (loading) {
    return <div className="text-ui-text-muted">Loading progress...</div>;
  }
  if (error) {
    return <div className="text-ui-danger text-xs">{error}</div>;
  }

  if (!user_habits || user_habits.length === 0) {
    return <div className="text-ui-text-muted">No progress found.</div>;
  }

  return (
    <div className="w-19/20 flex flex-col items-center justify-center align-middle mx-auto">
      {user_habits.map((habit) => (
        <div className="w-full max-w-xs" key={habit.template_id}>
          <ProgressItem
            name={habit.name}
            value={habit.value}
            target_value={habit.target_value}
            unit_abbreviation={habit.unit_abbreviation}
          />
        </div>
      ))}
    </div>
  );
};

function TodaysProgress() {
  return (
    <RightSideWrapper
      children={<TodaysProgressChild />}
      heading="Today's Progress"
    />
  );
}

export default TodaysProgress;

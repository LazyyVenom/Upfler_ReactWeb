import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { PublishingType } from "@/shared/types/publishing_types";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { FaPlus, FaBullseye } from "react-icons/fa";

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
    <div className="w-full bg-ui-surface rounded-full h-2 mt-1.5 mb-2 overflow-hidden border border-ui-border">
      <div
        className="bg-ui-accent h-full rounded-full transition-all duration-300"
        style={{ width: `${percent}%` }}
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
    <div className="w-full mb-3 rounded-xl border border-ui-border bg-ui-surface p-3 transition-colors hover:border-ui-border-bold">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-semibold text-ui-text-heading truncate">
            {name}
          </span>
          {publishing_type && (
            <PublishingTypeBadge publishing_type={publishing_type} />
          )}
        </div>
        <span className="text-xs font-medium text-ui-text-muted shrink-0">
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
    return (
      <div className="text-xs text-ui-text-muted py-2">
        Loading habit progress...
      </div>
    );
  }
  if (error) {
    return <div className="text-ui-danger text-xs py-2">{error}</div>;
  }

  if (!user_habits || user_habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-4 text-center gap-2.5 rounded-xl border border-ui-border bg-ui-surface">
        <div className="w-9 h-9 rounded-xl bg-ui-surface-raised border border-ui-border flex items-center justify-center text-ui-text-muted">
          <FaBullseye className="text-sm" />
        </div>
        <div className="text-xs text-ui-text-muted">
          No habits tracked yet today.
        </div>
        <Link
          to="/habits"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ui-bold text-ui-text-inverse text-xs font-semibold hover:opacity-90 transition-all"
        >
          <FaPlus className="text-2xs" />
          <span>Track Habits</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-1">
      {user_habits.map((habit) => (
        <ProgressItem
          key={habit.template_id}
          name={habit.name}
          value={habit.value}
          target_value={habit.target_value}
          unit_abbreviation={habit.unit_abbreviation}
        />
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

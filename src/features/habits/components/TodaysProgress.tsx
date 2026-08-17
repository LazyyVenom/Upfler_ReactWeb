import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { PublishingType } from "@/shared/types/publishing_types";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { FaPlus, FaBullseye, FaFire, FaCheck } from "react-icons/fa";

export function ProgressItem({
  template_id,
  name,
  value,
  target_value,
  unit_abbreviation,
  streak,
  publishing_type,
}: {
  template_id?: string;
  name: string;
  value: number;
  target_value: number;
  unit_abbreviation: string;
  streak?: number;
  publishing_type?: PublishingType | null;
}) {
  const percent =
    target_value > 0
      ? Math.min(Math.round((value / target_value) * 100), 100)
      : 0;
  const isCompleted = percent >= 100;

  const content = (
    <div className="w-full flex flex-col gap-2 p-3 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-all group shadow-2xs">
      {/* Top Row: Habit Name & Badges */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate">
          {name}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {streak && streak > 0 ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">
              <FaFire size={11} />
              <span>{streak}</span>
            </span>
          ) : null}
          {publishing_type && (
            <PublishingTypeBadge publishing_type={publishing_type} />
          )}
        </div>
      </div>

      {/* Middle Row: Progress Counts & Percentage */}
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-ui-text-muted">
          <span className="font-bold text-sm text-ui-text">{value}</span> / {target_value} {unit_abbreviation}
        </span>
        <span
          className={`font-semibold text-xs px-2 py-0.5 rounded-md flex items-center gap-1 ${
            isCompleted
              ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
              : "bg-ui-surface-raised border border-ui-border text-ui-text-muted"
          }`}
        >
          {isCompleted ? (
            <>
              <FaCheck size={10} />
              <span>Done</span>
            </>
          ) : (
            `${percent}%`
          )}
        </span>
      </div>

      {/* Bottom: Smooth Accent Progress Bar */}
      <div className="w-full bg-ui-surface-raised rounded-full h-1.5 overflow-hidden border border-ui-border">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isCompleted ? "bg-emerald-500" : "bg-ui-accent"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );

  if (template_id) {
    return (
      <Link
        to={`/habits?highlight=${template_id}#habit-${template_id}`}
        className="block w-full cursor-pointer"
      >
        {content}
      </Link>
    );
  }

  return content;
}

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
      <div className="text-sm text-ui-text-muted py-2">
        Loading habit progress...
      </div>
    );
  }
  if (error) {
    return <div className="text-ui-danger text-sm py-2">{error}</div>;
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
    <div className="w-full flex flex-col gap-2">
      {user_habits.map((habit) => (
        <ProgressItem
          key={habit.template_id}
          template_id={habit.template_id}
          name={habit.name}
          value={habit.value}
          target_value={habit.target_value}
          unit_abbreviation={habit.unit_abbreviation}
          streak={habit.streak}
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
      edit_redirect="/habits"
    />
  );
}

export default TodaysProgress;

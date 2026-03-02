import React, { useEffect } from "react";
import { useAccentColor } from "../../../store/accentColorStore";
import RightSideWrapper from "../common/RightSideWrapper";
import { useUserHabitDataStore } from "../../../store/userHabitProgressStore";

function ProgressBar({
  value,
  required_value,
}: {
  value: number;
  required_value: number;
}) {
  const { accent } = useAccentColor();
  const percent =
    required_value > 0 ? Math.min((value / required_value) * 100, 100) : 0;
  const accentClass = accent === "rose" ? "bg-rose-400" : "bg-orange-400";
  return (
    <div className="w-full bg-zinc-300 dark:bg-zinc-700 rounded h-2 mt-1 mb-2">
      <div
        className={accentClass + " h-2 rounded"}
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
}: {
  name: string;
  value: number;
  target_value: number;
  unit_abbreviation: string;
}) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center">
        <span className="text-sm dark:text-white font-medium">{name}</span>
        <span className="text-xs text-zinc-500 dark:text-gray-300">
          {value} / {target_value} {unit_abbreviation}
        </span>
      </div>
      <ProgressBar value={value} required_value={target_value} />
    </div>
  );
}

const TodaysProgressChild: React.FC = () => {
  const { user_habits, loading, error, fetchUserHabit } =
    useUserHabitDataStore();

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  if (loading) {
    return <div className="text-zinc-500">Loading progress...</div>;
  }
  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  if (!user_habits || user_habits.length === 0) {
    return <div className="text-zinc-500">No progress found.</div>;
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

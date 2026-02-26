import { useEffect } from "react";
import { useUserHabitDataStore } from "../../../store/userHabitProgressStore";
import { Outlet } from "react-router-dom";

function HabitTemplateMainSectionChild() {
  const { user_habits, loading, error, fetchUserHabit } =
    useUserHabitDataStore();
  const habits = user_habits ?? [];

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  // Debug log for troubleshooting
  if (typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.log("user_habits from store:", user_habits);
    // eslint-disable-next-line no-console
    console.log("habits array:", habits);
  }

  return (
    <>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Here you can view your habit progress.
      </p>
      {loading && <div className="text-zinc-500">Loading progress...</div>}
      {error && (
        <div className="text-red-500">
          {typeof error === "string" ? error : JSON.stringify(error)}
        </div>
      )}
      {!loading && !error && Array.isArray(habits) && habits.length === 0 && (
        <div className="text-zinc-500">No progress found.</div>
      )}
      {!loading && !error && Array.isArray(habits) && habits.length > 0 && (
        <ul className="mt-4 space-y-2">
          {habits.map((habit) => (
            <li
              key={habit.template_id}
              className="border rounded p-4 bg-white dark:bg-zinc-800 shadow"
            >
              <div className="font-semibold text-lg">{habit.name}</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-300">
                Value: {habit.value} / {habit.target_value}{" "}
                {habit.unit_abbreviation}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-300">
                Streak: {habit.streak} | Min: {habit.min_value} | Target Type:{" "}
                {habit.target_type}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-300">
                Unit: {habit.unit_name}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Outlet />
    </>
  );
}

export default HabitTemplateMainSectionChild;

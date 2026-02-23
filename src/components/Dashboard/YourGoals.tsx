import React, { useEffect } from "react";
import { useGoalsStore } from "../../store/goalsStore";

const YourGoals: React.FC = () => {
  const { goals, loading, error, fetchGoals } = useGoalsStore();

  useEffect(() => {
    fetchGoals();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        Your Goals
      </div>
      {loading && <div className="text-xs text-zinc-400">Loading...</div>}
      {error && <div className="text-xs text-red-500">{error}</div>}
      <ul className="list-disc pl-6 text-zinc-700 dark:text-zinc-200">
        {goals.length === 0 && !loading && (
          <li className="text-xs text-zinc-400">No goals found!</li>
        )}
        {goals.map((goal) => (
          <li key={goal.id} className="mb-1 text-sm">
            {goal.title}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YourGoals;

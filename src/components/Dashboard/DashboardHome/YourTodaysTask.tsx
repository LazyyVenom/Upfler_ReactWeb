import React, { useEffect } from "react";
import { useAccentColor } from "../../../store/accentColorStore";
import { useTasksStore } from "../../../store/tasksStore";

const YourTodaysTask: React.FC = () => {
  const { accent } = useAccentColor();
  const accentClass =
    accent === "rose"
      ? "accent-rose-400 text-rose-500"
      : "accent-orange-400 text-orange-500";

  const { tasks, loading, error, fetchTasks, completeTask, uncompleteTask } =
    useTasksStore();

  const today = new Date();
  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const endOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    23,
    59,
    59,
    999,
  );

  const todaysTasks = tasks.filter((task) => {
    const created = new Date(task.created_at);
    return created >= startOfDay && created <= endOfDay;
  });

  useEffect(() => {
    fetchTasks({});
  }, []);

  const handleCheck = (taskId: string, checked: boolean) => {
    if (!checked) {
      completeTask(taskId);
    } else {
      uncompleteTask(taskId);
    }
  };

  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        Today's Tasks
      </div>
      {loading && <div className="text-xs text-zinc-400">Loading...</div>}
      {error && <div className="text-xs text-red-500">{error}</div>}
      <ul className="pl-2 text-zinc-700 dark:text-zinc-200">
        {todaysTasks.length === 0 && !loading && (
          <li className="text-xs text-zinc-400">No tasks for today!</li>
        )}
        {todaysTasks.map((task, _) => (
          <li key={task.id} className="mb-2 text-sm flex items-center">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => handleCheck(task.id, task.completed || false)}
              className={
                "mr-2 " +
                (accent === "rose" ? "accent-rose-400" : "accent-orange-400")
              }
            />
            <span
              className={task.completed ? `line-through ${accentClass}` : ""}
            >
              {task.title}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YourTodaysTask;

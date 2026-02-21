import React from "react";

const tasks: string[] = [
  "Complete daily standup",
  "Review pull requests",
  "Write 500 words",
];

const YourTodaysTask: React.FC = () => {
  const [checked, setChecked] = React.useState<boolean[]>(
    Array(tasks.length).fill(false),
  );

  const handleCheck = (idx: number) => {
    setChecked((prev) => {
      const updated = [...prev];
      updated[idx] = !updated[idx];
      return updated;
    });
  };

  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        Today's Tasks
      </div>
      <ul className="pl-2 text-zinc-700 dark:text-zinc-200">
        {tasks.map((task, idx) => (
          <li key={idx} className="mb-2 text-sm flex items-center">
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => handleCheck(idx)}
              className="mr-2 accent-rose-400"
            />
            <span
              className={
                checked[idx]
                  ? "line-through text-gray-400 dark:text-zinc-500"
                  : ""
              }
            >
              {task}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YourTodaysTask;

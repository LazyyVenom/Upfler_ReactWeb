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
    <div className="w-full flex flex-col items-start p-4 bg-[#23272f] rounded-xl border border-gray-700 shadow-sm mb-4">
      <div className="text-lg text-white mb-2">Today's Tasks</div>
      <ul className="pl-2 text-gray-200">
        {tasks.map((task, idx) => (
          <li key={idx} className="mb-2 text-sm flex items-center">
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => handleCheck(idx)}
              className="mr-2 accent-blue-400"
            />
            <span className={checked[idx] ? "line-through text-gray-500" : ""}>
              {task}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YourTodaysTask;

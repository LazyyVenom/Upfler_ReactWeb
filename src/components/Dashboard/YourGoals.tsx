import React from "react";

interface Goals {
  title: string;
}

const goals: Goals[] = [
  { title: "Finish React project" },
  { title: "Read 10 pages" },
  { title: "Exercise 30 mins" },
];

const YourGoals: React.FC = () => {
  return (
    <div className="w-full flex flex-col items-start p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm mb-4 transition-colors duration-200">
      <div className="text-lg text-zinc-800 dark:text-zinc-100 mb-2">
        Your Goals
      </div>
      <ul className="list-disc pl-6 text-zinc-700 dark:text-zinc-200">
        {goals.map((goal, idx) => (
          <li key={idx} className="mb-1 text-sm">
            {goal.title}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default YourGoals;

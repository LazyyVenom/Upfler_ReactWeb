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
    <div className="w-full flex flex-col items-start p-4 bg-[#23272f] rounded-xl border border-gray-700 shadow-sm mb-4">
      <div className="text-lg text-white mb-2">Your Goals</div>
      <ul className="list-disc pl-6 text-gray-200">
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

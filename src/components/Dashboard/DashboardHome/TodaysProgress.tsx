import React from "react";
import { useAccentColor } from "../../../store/accentColorStore";
import RightSideWrapper from "../common/RightSideWrapper";

interface Unit {
  name: string;
  min_value: number;
  max_value: number;
  abbrevation: string;
}

interface Progress {
  title: string;
  value: number;
  required_value: number;
  unit: Unit;
}

const progressList: Progress[] = [
  {
    title: "Pages Read",
    value: 7,
    required_value: 10,
    unit: { name: "pages", min_value: 0, max_value: 20, abbrevation: "pg" },
  },
  {
    title: "Exercise",
    value: 20,
    required_value: 30,
    unit: { name: "minutes", min_value: 0, max_value: 60, abbrevation: "min" },
  },
  {
    title: "Coding",
    value: 2,
    required_value: 3,
    unit: { name: "hours", min_value: 0, max_value: 5, abbrevation: "hr" },
  },
];

function ProgressBar({
  value,
  required_value,
}: {
  value: number;
  required_value: number;
}) {
  const { accent } = useAccentColor();
  const percent = Math.min((value / required_value) * 100, 100);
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

function ProgressItem({ title, unit, value, required_value }: Progress) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center">
        <span className="text-sm dark:text-white font-medium">{title}</span>
        <span className="text-xs text-zinc-500 dark:text-gray-300">
          {value} / {required_value} {unit.abbrevation}
        </span>
      </div>
      <ProgressBar value={value} required_value={required_value} />
    </div>
  );
}

const TodaysProgressChild: React.FC = () => {
  return (
    <div className="w-19/20 flex flex-col items-center justify-center align-middle mx-auto">
      {progressList.map((progress, idx) => (
        <div className="w-full max-w-xs">
          <ProgressItem key={idx} {...progress} />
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

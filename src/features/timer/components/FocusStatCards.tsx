import React from "react";
import { useTimerStore } from "../store/timerStore";
import { FaFire, FaClock, FaCoffee, FaPaw } from "react-icons/fa";

export const FocusStatCards: React.FC = () => {
  const { sessionsCompleted, durationMinutes } = useTimerStore();

  const totalFocusMinutes = sessionsCompleted * durationMinutes;
  const hours = Math.floor(totalFocusMinutes / 60);
  const remainingMins = totalFocusMinutes % 60;
  const timeFormatted =
    hours > 0 ? `${hours}h ${remainingMins}m` : `${remainingMins} mins`;

  const sprintsUntilLongBreak = 4 - (sessionsCompleted % 4);

  const cards = [
    {
      icon: <FaClock className="text-ui-accent" />,
      label: "Total Focus Today",
      value: timeFormatted,
      subtext: "Deep work time logged",
      bg: "bg-ui-accent/10 border-ui-accent/20",
    },
    {
      icon: <FaFire className="text-amber-500" />,
      label: "Completed Sprints",
      value: `${sessionsCompleted}`,
      subtext: "Timer sessions done",
      bg: "bg-amber-500/10 border-amber-500/20",
    },
    {
      icon: <FaCoffee className="text-emerald-500" />,
      label: "Next Long Break",
      value: `${sprintsUntilLongBreak} left`,
      subtext: "Every 4th sprint earns 15m",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      icon: <FaPaw className="text-indigo-500" />,
      label: "Pet Focus Bounty",
      value: `+${sessionsCompleted * 25} XP`,
      subtext: `${sessionsCompleted * 2} treats collected`,
      bg: "bg-indigo-500/10 border-indigo-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
      {cards.map((c, i) => (
        <div
          key={i}
          className="p-4 rounded-2xl border border-ui-border bg-ui-surface flex flex-col gap-2 shadow-2xs hover:border-ui-border-bold transition-all"
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 text-xs ${c.bg}`}
            >
              {c.icon}
            </div>
            <span className="text-xs font-semibold text-ui-text-muted truncate">
              {c.label}
            </span>
          </div>

          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-ui-text-heading leading-none tabular-nums">
              {c.value}
            </span>
          </div>

          <span className="text-[11px] text-ui-text-muted truncate">
            {c.subtext}
          </span>
        </div>
      ))}
    </div>
  );
};

export default FocusStatCards;

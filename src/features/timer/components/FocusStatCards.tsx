import React from "react";
import { useTimerStore } from "../store/timerStore";
import { useFocusSessionsStore } from "../store/focusSessionsStore";
import { FaFire, FaClock, FaCoffee } from "react-icons/fa";

export const FocusStatCards: React.FC = () => {
  const sessionsCompleted = useTimerStore((s) => s.sessionsCompleted);
  const todayStats = useFocusSessionsStore((s) => s.todayStats);
  const settings = useFocusSessionsStore((s) => s.settings);

  const totalSeconds = todayStats?.total_seconds ?? 0;
  const hours = Math.floor(totalSeconds / 3600);
  const remainingMins = Math.floor((totalSeconds % 3600) / 60);
  const timeFormatted =
    hours > 0 ? `${hours}h ${remainingMins}m` : `${remainingMins} mins`;

  const interval = settings?.long_break_interval ?? 4;
  const sprintsUntilLongBreak = interval - (sessionsCompleted % interval);

  const cards = [
    {
      icon: <FaClock className="text-ui-accent" />,
      label: "Total Focus Today",
      value: timeFormatted,
      subtext: "Deep work time logged",
      bg: "bg-ui-accent/10 border-ui-accent/20",
    },
    {
      icon: <FaFire className="text-ui-text-secondary" />,
      label: "Completed Sprints",
      value: `${todayStats?.sessions_count ?? 0}`,
      subtext: "Timer sessions done",
      bg: "bg-ui-surface-overlay border-ui-border",
    },
    {
      icon: <FaCoffee className="text-ui-text-secondary" />,
      label: "Next Long Break",
      value: `${sprintsUntilLongBreak} left`,
      subtext: `Every ${interval}th sprint earns ${settings?.long_break_minutes ?? 15}m`,
      bg: "bg-ui-surface-overlay border-ui-border",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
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

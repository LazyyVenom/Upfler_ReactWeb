import { useMemo } from "react";
import { IoFlame } from "react-icons/io5";
import { FaCheckCircle, FaChartPie } from "react-icons/fa";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";

interface Props {
  stats: HabitStatsResponse;
}

function StatSummaryCards({ stats }: Props) {
  const consistencyPct = useMemo(() => {
    const start = new Date(stats.start_date + "T00:00:00");
    const end = new Date(stats.end_date + "T00:00:00");
    const totalDays =
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    if (totalDays <= 0) return 0;
    return Math.min(100, Math.round((stats.total_count / totalDays) * 100));
  }, [stats]);

  const cards = [
    {
      icon: <IoFlame className="text-ui-warning" />,
      label: "Current Streak",
      value: `${stats.streak}`,
      suffix: "days",
      accent: "text-ui-warning",
      bg: "bg-ui-warning/10 border-ui-warning/20",
    },
    {
      icon: <FaCheckCircle className="text-ui-success" />,
      label: "Total Completions",
      value: `${stats.total_count}`,
      suffix: "days logged",
      accent: "text-ui-success",
      bg: "bg-ui-success/10 border-ui-success/20",
    },
    {
      icon: <FaChartPie className="text-ui-accent" />,
      label: "Consistency",
      value: `${consistencyPct}%`,
      suffix: "of days completed",
      accent: "text-ui-accent",
      bg: "bg-ui-accent/10 border-ui-accent/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2 shadow-2xs"
        >
          <div className={`flex items-center gap-2 text-xs font-medium ${card.accent}`}>
            <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.bg}`}>
              {card.icon}
            </div>
            <span className="text-ui-text-muted">{card.label}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-ui-text-heading leading-none">
              {card.value}
            </span>
            <span className="text-xs text-ui-text-faded">{card.suffix}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatSummaryCards;

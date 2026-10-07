import { IoFlame } from "react-icons/io5";
import { FaCheckCircle, FaChartPie } from "react-icons/fa";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { formatAmount } from "@/shared/utils/number";

interface Props {
  stats: HabitStatsResponse;
}

function StatSummaryCards({ stats }: Props) {
  const completionPct = Math.round(stats.completion_rate * 100);
  const periodLabel =
    stats.target_type === "WEEKLY"
      ? "weeks"
      : stats.target_type === "MONTHLY"
        ? "months"
        : "days";

  const cards = [
    {
      icon: <IoFlame className="text-ui-warning" />,
      label: "Longest Streak",
      value: formatAmount(stats.longest_streak),
      suffix: periodLabel,
      accent: "text-ui-warning",
      bg: "bg-ui-warning/10 border-ui-warning/20",
    },
    {
      icon: <FaCheckCircle className="text-ui-success" />,
      label: "Total Completions",
      value: formatAmount(stats.total_count),
      suffix: `${periodLabel} logged`,
      accent: "text-ui-success",
      bg: "bg-ui-success/10 border-ui-success/20",
    },
    {
      icon: <FaChartPie className="text-ui-accent" />,
      label: "Consistency",
      value: `${completionPct}%`,
      suffix: `of ${periodLabel} completed`,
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

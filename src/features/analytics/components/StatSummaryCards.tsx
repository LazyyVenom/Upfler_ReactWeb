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
    <div className="grid grid-cols-3 rounded-2xl bg-ui-surface-raised divide-x divide-ui-border/60 lg:rounded-none lg:bg-transparent lg:divide-x-0 lg:gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="p-3 min-w-0 flex flex-col gap-2 lg:p-4 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface-raised lg:shadow-2xs"
        >
          <div className={`flex items-center gap-2 text-xs font-medium ${card.accent}`}>
            <div className={`max-lg:hidden w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.bg}`}>
              {card.icon}
            </div>
            <span className="text-ui-text-muted leading-tight">{card.label}</span>
          </div>
          <div className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-1.5">
            <span className="text-xl lg:text-2xl font-bold text-ui-text leading-none">
              {card.value}
            </span>
            <span className="text-[11px] leading-tight lg:text-xs text-ui-text-faded">{card.suffix}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatSummaryCards;

import { IoFlame } from "react-icons/io5";
import { FaCheckCircle, FaChartPie } from "react-icons/fa";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import { formatAmount } from "@/shared/utils/number";
import { formatConsistency, periodNoun } from "../utils/consistency";

interface Props {
  stats: HabitStatsResponse;
}

function StatSummaryCards({ stats }: Props) {
  const cards = [
    {
      icon: <IoFlame />,
      label: "Longest Streak",
      value: formatAmount(stats.longest_streak),
      suffix: periodNoun(stats.target_type, stats.longest_streak),
    },
    {
      icon: <FaCheckCircle />,
      label: "Total Completions",
      value: formatAmount(stats.total_count),
      suffix: `${periodNoun(stats.target_type, stats.total_count)} logged`,
    },
    {
      icon: <FaChartPie />,
      label: "Consistency",
      value: formatConsistency(stats.completion_rate),
      suffix: `of ${periodNoun(stats.target_type, 2)} completed`,
    },
  ];

  return (
    <div className="grid grid-cols-3 rounded-2xl bg-ui-surface-raised divide-x divide-ui-border/60 lg:rounded-none lg:bg-transparent lg:divide-x-0 lg:gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="p-3 min-w-0 flex flex-col gap-2 lg:p-4 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface-raised lg:shadow-2xs"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-ui-text-muted">
            <div className="max-lg:hidden w-7 h-7 rounded-lg border border-ui-border bg-ui-surface-overlay/80 flex items-center justify-center shrink-0">
              {card.icon}
            </div>
            <span className="text-ui-text-muted leading-tight">{card.label}</span>
          </div>
          <div className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-1.5">
            <span className="text-xl lg:text-2xl font-bold text-ui-text leading-none">
              {card.value}
            </span>
            <span className="text-[11px] leading-tight lg:text-xs text-ui-text-muted">{card.suffix}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatSummaryCards;

import { useMemo } from "react";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import HabitMonthCalendar from "./HabitMonthCalendar";
import HabitYearHeatmap from "./HabitYearHeatmap";

interface Props {
  stats: HabitStatsResponse;
  unitAbbreviation?: string;
  showSummary?: boolean;
}

function HabitHeatmapCalendar({ stats, unitAbbreviation = "", showSummary = false }: Props) {
  const isSingleMonth = useMemo(() => {
    const start = new Date(stats.start_date + "T00:00:00");
    const end = new Date(stats.end_date + "T00:00:00");
    const diffDays =
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diffDays <= 32;
  }, [stats.start_date, stats.end_date]);

  if (isSingleMonth) {
    return (
      <HabitMonthCalendar
        stats={stats}
        unitAbbreviation={unitAbbreviation}
        showSummary={showSummary}
      />
    );
  }

  return (
    <HabitYearHeatmap
      stats={stats}
      unitAbbreviation={unitAbbreviation}
      showSummary={showSummary}
    />
  );
}

export default HabitHeatmapCalendar;

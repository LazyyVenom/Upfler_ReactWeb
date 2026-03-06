import { useState } from "react";

interface HabitStatsResponse {
  habit_id: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  data: Record<string, number>;
  total_count: number;
  streak: number;
}

interface HeatmapProps {
  stats: HabitStatsResponse;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getIntensity(value: number, max: number): number {
  if (max === 0 || value === 0) return 0;
  const ratio = value / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

const intensityClass: Record<number, string> = {
  0: "bg-zinc-150 dark:bg-zinc-800",
  1: "bg-zinc-300 dark:bg-zinc-600",
  2: "bg-zinc-400 dark:bg-zinc-500",
  3: "bg-zinc-500 dark:bg-zinc-400",
  4: "bg-zinc-700 dark:bg-zinc-200",
};

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function toYMD(date: Date): string {
  return date.toISOString().split("T")[0];
}

function Heatmap({ stats }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);
  const start = new Date(stats.start_date);
  const end = new Date(stats.end_date);

  // Pad start back to Sunday of its week
  const paddedStart = addDays(start, -start.getDay());

  // Build list of all days from paddedStart to end
  const allDays: Date[] = [];
  let cur = paddedStart;
  while (cur <= end) {
    allDays.push(new Date(cur));
    cur = addDays(cur, 1);
  }
  // Ensure last week is complete (pad to Saturday)
  while (allDays[allDays.length - 1].getDay() !== 6) {
    allDays.push(addDays(allDays[allDays.length - 1], 1));
  }

  // Group into weeks (columns)
  const weeks: Date[][] = [];
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7));
  }

  const max = Math.max(0, ...Object.values(stats.data));

  // Month labels: place label at the first week a new month starts
  const monthLabels: { weekIdx: number; label: string }[] = [];
  weeks.forEach((week, wi) => {
    const firstDay = week[0];
    if (wi === 0 || firstDay.getDate() <= 7) {
      const label = MONTHS[firstDay.getMonth()];
      if (
        monthLabels.length === 0 ||
        monthLabels[monthLabels.length - 1].label !== label
      ) {
        monthLabels.push({ weekIdx: wi, label });
      }
    }
  });

  return (
    <div className="overflow-x-auto relative">
      {tooltip && (
        <div
          className="fixed z-50 px-2 py-1 text-[11px] font-medium rounded-md bg-zinc-800 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-800 shadow-md pointer-events-none whitespace-nowrap"
          style={{ left: tooltip.x + 10, top: tooltip.y - 28 }}
        >
          {tooltip.text}
        </div>
      )}
      <div className="inline-flex flex-col gap-1 min-w-max">
        {/* Month labels */}
        <div className="flex ml-8">
          {weeks.map((_, wi) => {
            const ml = monthLabels.find((m) => m.weekIdx === wi);
            return (
              <div
                key={wi}
                className="w-4 mr-1 text-[10px] text-zinc-400 dark:text-zinc-500 leading-none"
              >
                {ml ? ml.label : ""}
              </div>
            );
          })}
        </div>

        {/* Grid rows (one per day-of-week) */}
        <div className="flex gap-0">
          {/* Day labels */}
          <div className="flex flex-col gap-1 mr-1">
            {DAYS.map((d, i) => (
              <div
                key={d}
                className="w-6 h-4 text-[10px] text-zinc-400 dark:text-zinc-500 leading-none flex items-center"
              >
                {i % 2 === 1 ? d : ""}
              </div>
            ))}
          </div>

          {/* Weeks */}
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1 mr-1">
              {week.map((day) => {
                const ymd = toYMD(day);
                const value = stats.data[ymd] ?? 0;
                const intensity = getIntensity(value, max);
                const isOutOfRange = day < start || day > end;
                return (
                  <div
                    key={ymd}
                    onMouseMove={(e) => {
                      if (!isOutOfRange)
                        setTooltip({
                          x: e.clientX,
                          y: e.clientY,
                          text: `${ymd}: ${value}`,
                        });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                    className={`w-4 h-4 rounded-sm transition-colors duration-150 cursor-default ${
                      isOutOfRange
                        ? "bg-transparent"
                        : intensityClass[intensity]
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 mt-1 ml-8 self-end">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
            Less
          </span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <div
              key={lvl}
              className={`w-4 h-4 rounded-sm ${intensityClass[lvl]}`}
            />
          ))}
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
            More
          </span>
        </div>
      </div>
    </div>
  );
}

export default Heatmap;

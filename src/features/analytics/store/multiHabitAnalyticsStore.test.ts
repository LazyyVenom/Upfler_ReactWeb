import { describe, expect, it } from "vitest";
import { useMultiHabitAnalyticsStore } from "./multiHabitAnalyticsStore";
import type { HabitOverviewResponse } from "@/features/analytics/types/analytics";

const DATES = ["2026-12-04", "2026-12-05", "2026-12-06"];

function overview(): HabitOverviewResponse {
  return {
    start_date: DATES[0],
    end_date: DATES[2],
    habits: [
      {
        template_id: "daily",
        name: "Run",
        unit_abbreviation: "km",
        target_value: 5,
        target_type: "DAILY",
        streak: 0,
        days: [
          { date: DATES[0], value: 1, status: "INCOMPLETE" },
          { date: DATES[1], value: 5, status: "COMPLETE" },
          { date: DATES[2], value: 0, status: "INCOMPLETE" },
        ],
      },
      {
        template_id: "weekly",
        name: "Weekly Budget Review",
        unit_abbreviation: "times",
        target_value: 1,
        target_type: "WEEKLY",
        streak: 1,
        days: [
          { date: DATES[0], value: 0, status: "INCOMPLETE" },
          { date: DATES[1], value: 1, status: "COMPLETE" },
          { date: DATES[2], value: 0, status: "INCOMPLETE" },
        ],
      },
    ],
    daily_summary: DATES.map((date) => ({
      date,
      completed_count: 1,
      total_habits: 2,
      percentage: 50,
    })),
    today: { completed: 1, total: 2, rate: 0.5 },
  };
}

describe("computeAnalyticsData", () => {
  it("derives the All habits row from the per-habit cells for each day", () => {
    const data = useMultiHabitAnalyticsStore.getState().computeAnalyticsData(overview());
    expect(data.dailySynergy.map((d) => d.completedCount)).toEqual([0, 2, 0]);
    expect(data.dailySynergy.map((d) => d.percentage)).toEqual([0, 100, 0]);
    expect(data.dailySynergy.map((d) => d.isPerfectDay)).toEqual([false, true, false]);
    data.dailySynergy.forEach((col, idx) => {
      const checked = data.rows.filter((row) => row.days[idx].isCompleted).length;
      expect(col.completedCount).toBe(checked);
      expect(col.totalHabits).toBe(data.rows.length);
    });
  });

  it("keeps the today KPI period-based", () => {
    const data = useMultiHabitAnalyticsStore.getState().computeAnalyticsData(overview());
    expect(data.todayCompletedCount).toBe(1);
    expect(data.totalHabitsCount).toBe(2);
    expect(data.overallTodayRate).toBe(50);
  });
});

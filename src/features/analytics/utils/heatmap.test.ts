import { describe, expect, it } from "vitest";
import { computeMonthMarkers } from "./heatmap";

function key(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function buildWeeks(start: string, end: string) {
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  const cur = new Date(startDate);
  cur.setUTCDate(cur.getUTCDate() - cur.getUTCDay());
  const last = new Date(endDate);
  last.setUTCDate(last.getUTCDate() + (6 - last.getUTCDay()));
  const days: { date: string; inRange: boolean }[] = [];
  while (cur <= last) {
    days.push({ date: key(cur), inRange: cur >= startDate && cur <= endDate });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

function weekOf(weeks: ReturnType<typeof buildWeeks>, date: string): number {
  return weeks.findIndex((w) => w.some((d) => d.date === date));
}

describe("computeMonthMarkers", () => {
  it("labels each month on the week containing its 1st across a rolling year", () => {
    const weeks = buildWeeks("2025-12-11", "2026-12-10");
    const markers = computeMonthMarkers(weeks);
    expect(markers.map((m) => m.label)).toEqual([
      "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ]);
    expect(markers[1]).toEqual({ weekIdx: weekOf(weeks, "2026-01-01"), label: "Jan" });
    expect(markers.find((m) => m.label === "Oct")?.weekIdx).toBe(weekOf(weeks, "2026-10-01"));
    expect(markers[markers.length - 1]).toEqual({
      weekIdx: weekOf(weeks, "2026-12-01"),
      label: "Dec",
    });
  });

  it("labels a week that straddles months with the month whose 1st it contains", () => {
    const weeks = buildWeeks("2026-01-01", "2026-12-10");
    const straddle = weekOf(weeks, "2026-11-29");
    expect(weeks[straddle][0].date).toBe("2026-11-29");
    expect(computeMonthMarkers(weeks)).toContainEqual({ weekIdx: straddle, label: "Dec" });
  });

  it("does not label the current week with the previous month", () => {
    const weeks = buildWeeks("2025-12-11", "2026-12-10");
    const current = weekOf(weeks, "2026-12-10");
    expect(computeMonthMarkers(weeks).find((m) => m.weekIdx === current)).toBeUndefined();
  });

  it("handles the year boundary with Jan in the week of Jan 1", () => {
    const weeks = buildWeeks("2026-01-01", "2026-12-31");
    const markers = computeMonthMarkers(weeks);
    expect(markers[0]).toEqual({ weekIdx: 0, label: "Jan" });
    expect(markers.map((m) => m.label)).toEqual([
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ]);
    const labels = new Set(markers.map((m) => m.label));
    expect(labels.size).toBe(markers.length);
  });

  it("drops a leading partial-month label that would collide with the next one", () => {
    const weeks = buildWeeks("2026-02-25", "2026-06-30");
    const markers = computeMonthMarkers(weeks);
    expect(markers[0]).toEqual({ weekIdx: weekOf(weeks, "2026-03-01"), label: "Mar" });
    expect(markers.map((m) => m.label)).toEqual(["Mar", "Apr", "May", "Jun"]);
  });

  it("keeps labels at least two weeks apart", () => {
    for (const [start, end] of [
      ["2025-12-11", "2026-12-10"],
      ["2026-01-01", "2026-12-31"],
      ["2025-03-14", "2026-03-13"],
      ["2024-02-17", "2025-02-15"],
    ]) {
      const markers = computeMonthMarkers(buildWeeks(start, end));
      for (let i = 1; i < markers.length; i++) {
        expect(markers[i].weekIdx - markers[i - 1].weekIdx).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

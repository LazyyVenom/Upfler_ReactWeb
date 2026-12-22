import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import MultiHabitConsistencyMatrix from "./MultiHabitConsistencyMatrix";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

async function render(node: React.ReactNode) {
  await act(async () => {
    root.render(<MemoryRouter>{node}</MemoryRouter>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("MultiHabitConsistencyMatrix", () => {
  it("links each row to its habit", async () => {
    const habit = (template_id: string, name: string) => ({
      template_id,
      name,
      unit_abbreviation: "km",
      target_value: 5,
      target_type: "DAILY" as const,
      streak: 0,
      days: [{ date: "2026-12-06", value: 5, status: "COMPLETE" as const }],
    });
    const data = useMultiHabitAnalyticsStore.getState().computeAnalyticsData({
      start_date: "2026-12-06",
      end_date: "2026-12-06",
      habits: [habit("t1", "Run"), habit("t2", "Read")],
      daily_summary: [{ date: "2026-12-06", completed_count: 2, total_habits: 2, percentage: 100 }],
      today: { completed: 2, total: 2, rate: 1 },
    });
    await render(<MultiHabitConsistencyMatrix data={data} />);
    const links = [...container.querySelectorAll("a")].map((a) => [a.getAttribute("aria-label"), a.getAttribute("href")]);
    expect(links).toEqual([
      ["Run", "/habits/t1"],
      ["Read", "/habits/t2"],
    ]);
  });
});

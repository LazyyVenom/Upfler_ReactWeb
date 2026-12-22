import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const stub = vi.hoisted(() => (label: string) => ({ default: () => <div>{label}</div> }));
vi.mock("@/features/social/components/UserFeed", () => stub("Feed"));
vi.mock("@/features/social/components/AddPost", () => stub("Composer"));
vi.mock("@/features/social/components/PeopleWithYourInterests", () => stub("People widget"));
vi.mock("@/features/habits/components/TodaysProgress", () => stub("Habits widget"));
vi.mock("@/features/tasks/components/YourTodaysTask", () => stub("Tasks widget"));
vi.mock("@/features/goals/components/YourGoals", () => stub("Goals widget"));
vi.mock("@/features/analytics/components/MultiHabitAnalyticsSection", () => stub("Analytics"));
vi.mock("@/features/analytics/components/ProgressBarsWidget", () => stub("Trackers widget"));
vi.mock("@/features/analytics/components/XpSummaryWidget", () => stub("Level widget"));

import DashboardPage from "./DashboardPage";
import ProgressPage from "./ProgressPage";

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

function setDesktop(desktop: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: desktop,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
}

const WIDGETS = ["Habits widget", "Goals widget", "Tasks widget", "People widget"];

describe("Home and Progress widgets", () => {
  it("keeps every widget on desktop Home and leaves Goals off Progress", async () => {
    setDesktop(true);
    await render(<DashboardPage />);
    for (const label of WIDGETS) expect(container.textContent).toContain(label);
    await render(<ProgressPage />);
    expect(container.textContent).toContain("Trackers widget");
    expect(container.textContent).not.toContain("Goals widget");
  });

  it("shows only the feed on phone Home and moves Goals to Progress", async () => {
    setDesktop(false);
    await render(<DashboardPage />);
    expect(container.textContent).toContain("Feed");
    for (const label of WIDGETS) expect(container.textContent).not.toContain(label);
    expect(container.querySelector("aside")).toBeNull();
    await render(<ProgressPage />);
    expect(container.textContent).toContain("Goals widget");
  });
});

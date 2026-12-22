import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const HABIT_ID = "93aec4c8-34af-4a6c-87c3-3dbd20c6eba7";

const fetchHabitTemplate = vi.fn();

vi.mock("@/features/profile/services/userProfileApi", () => ({
  default: vi.fn().mockResolvedValue({
    name: "Upfler",
    username: "upfler",
    mine: false,
    avatar_url: null,
    user_progress: {
      PUBLIC: [
        {
          template_id: "93aec4c8-34af-4a6c-87c3-3dbd20c6eba7",
          name: "Improve everyday",
          value: 0,
          streak: 0,
          target_value: 1,
          unit_name: "Sessions",
          unit_abbreviation: "sessions",
          min_value: 1,
          target_type: "DAILY",
          publishing_type: "PUBLIC",
        },
      ],
      PRIVATE: [],
      FRIENDS: [],
    },
  }),
}));

vi.mock("@/features/analytics/services/analyticsApi", () => ({
  fetchUserHabitStats: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/features/habits/services/habitsApi", () => ({
  fetchHabitTemplate: (...args: unknown[]) => fetchHabitTemplate(...args),
}));

import UserHabitPage from "./UserHabitPage";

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
  fetchHabitTemplate.mockReset();
});

async function renderPage() {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[`/u/upfler/h/${HABIT_ID}`]}>
        <Routes>
          <Route path="/u/:username/h/:habit_id" element={<UserHabitPage />} />
        </Routes>
      </MemoryRouter>,
    );
  });
  await act(async () => {
    await Promise.resolve();
  });
}

function aboutLink() {
  return Array.from(container.querySelectorAll("a")).find((a) => a.textContent?.includes("About this habit"));
}

describe("UserHabitPage", () => {
  it("hides the template link when the template is not public", async () => {
    fetchHabitTemplate.mockRejectedValue(new Error("Not found"));
    await renderPage();
    expect(container.textContent).toContain("Improve everyday");
    expect(aboutLink()).toBeUndefined();
  });

  it("links to the template when it loads", async () => {
    fetchHabitTemplate.mockResolvedValue({
      id: HABIT_ID,
      name: "Improve everyday",
      category_name: "Productivity",
      habit_type: "POSITIVE",
      unit_name: "Sessions",
      unit_abbreviation: "sessions",
    });
    await renderPage();
    expect(aboutLink()?.getAttribute("href")).toBe(`/habits/${HABIT_ID}`);
  });
});

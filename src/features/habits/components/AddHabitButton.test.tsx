import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { PublishingType } from "@/shared/types/publishing_types";

const takeHabitTemplate = vi.fn();
const getMine = vi.fn();

vi.mock("@/features/habits/services/habitsApi", () => ({
  takeHabitTemplate: (...args: unknown[]) => takeHabitTemplate(...args),
}));
vi.mock("@/core/api/prefetch", () => ({
  getWithPrefetch: (...args: unknown[]) => getMine(...args),
}));

import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import AddHabitButton from "./AddHabitButton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const habit: UserHabitProgress = {
  template_id: "t1",
  name: "Running",
  value: 2,
  streak: 3,
  target_value: 5,
  unit_name: "Kilometers",
  unit_abbreviation: "km",
  min_value: 0,
  target_type: "WEEKLY",
  publishing_type: PublishingType.PUBLIC,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  useUserHabitDataStore.getState().clearUserHabit();
  takeHabitTemplate.mockReset().mockResolvedValue(undefined);
  getMine.mockReset().mockResolvedValue({ data: [] });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  useAuthStore.setState({ accessToken: null });
});

async function render() {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={["/u/ada"]}>
        <Routes>
          <Route path="/u/ada" element={<AddHabitButton habit={habit} />} />
          <Route path="/login" element={<p>LOGIN</p>} />
        </Routes>
      </MemoryRouter>,
    );
  });
}

const addButton = () =>
  container.querySelector<HTMLButtonElement>('button[aria-label="Add Running to your habits"]');

describe("AddHabitButton", () => {
  it("adds the habit with the same target", async () => {
    useAuthStore.setState({ accessToken: "token" });
    await render();
    await act(async () => addButton()?.click());
    expect(document.querySelector<HTMLInputElement>("#habit-target")?.value).toBe("5");

    getMine.mockResolvedValue({ data: [habit] });
    await act(async () => {
      document
        .querySelector("form")
        ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    expect(takeHabitTemplate).toHaveBeenCalledWith({
      template_id: "t1",
      target_value: 5,
      target_type: "WEEKLY",
      publishing_type: PublishingType.PUBLIC,
    });
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(container.textContent).toBe("Added");
  });

  it("shows a habit you already track as added", async () => {
    useAuthStore.setState({ accessToken: "token" });
    getMine.mockResolvedValue({ data: [habit] });
    await render();
    expect(addButton()).toBeNull();
    expect(container.textContent).toBe("Added");
  });

  it("sends signed-out visitors to log in", async () => {
    await render();
    await act(async () => addButton()?.click());
    expect(container.textContent).toBe("LOGIN");
    expect(getMine).not.toHaveBeenCalled();
  });
});

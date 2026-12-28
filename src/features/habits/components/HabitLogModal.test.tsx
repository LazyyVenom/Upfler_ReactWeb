import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { UserHabitProgress } from "@/features/habits/types/habits";

const postHabitLog = vi.fn();

vi.mock("@/features/habits/services/habitLogsApi", () => ({
  postHabitLog: (...args: unknown[]) => postHabitLog(...args),
  listHabitLogs: vi.fn().mockResolvedValue([]),
  deleteHabitLog: vi.fn(),
}));
vi.mock("@/features/gamification/store/rewardStore", () => ({
  announceRewardsAndSyncXp: vi.fn(),
}));

import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import HabitLogModal from "./HabitLogModal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const habit: UserHabitProgress = {
  template_id: "t1",
  name: "Running",
  value: 2,
  streak: 0,
  target_value: 5,
  unit_name: "Kilometers",
  unit_abbreviation: "km",
  min_value: 0,
  target_type: "DAILY",
  publishing_type: null,
};

let container: HTMLDivElement;
let root: Root;
const fetchUserHabit = vi.fn().mockResolvedValue(undefined);
const onClose = vi.fn();

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  useUserHabitDataStore.setState({ fetchUserHabit });
  postHabitLog.mockReset().mockResolvedValue({ rewards: null });
  fetchUserHabit.mockClear();
  onClose.mockClear();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

async function submit(h: UserHabitProgress) {
  await act(async () => root.render(<HabitLogModal habit={h} onClose={onClose} />));
  await act(async () => {
    document
      .querySelector("form")
      ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

describe("HabitLogModal", () => {
  it("sets today's value for a daily habit and refreshes", async () => {
    await submit(habit);
    expect(postHabitLog).toHaveBeenCalledWith(
      expect.objectContaining({ template_id: "t1", value: 2, mode: "SET" }),
    );
    expect(fetchUserHabit).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("asks for a number when a weekly habit is left blank", async () => {
    await submit({ ...habit, target_type: "WEEKLY" });
    expect(postHabitLog).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain("Please enter a valid number.");
  });

  it("stays open with the error when logging fails", async () => {
    postHabitLog.mockRejectedValue(new Error("nope"));
    await submit(habit);
    expect(onClose).not.toHaveBeenCalled();
    expect(document.querySelector("[role=dialog] .text-ui-danger")).not.toBeNull();
  });
});

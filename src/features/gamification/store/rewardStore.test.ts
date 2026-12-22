import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RewardSummary } from "@/core/api/types";
import { announceRewards } from "@/features/gamification/store/rewardStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { useToastStore } from "@/shared/store/toastStore";

const fetchXpData = vi.fn(async () => undefined);

function rewards(overrides: Partial<RewardSummary>): RewardSummary {
  return { xp: 0, treats: 0, pet_xp: 0, leveled_up: false, new_level: null, ...overrides };
}

function toastTexts() {
  return useToastStore.getState().toasts.map((t) => t.text);
}

beforeEach(() => {
  fetchXpData.mockClear();
  useToastStore.setState({ toasts: [] });
  useXpDataStore.setState({ fetchXpData });
});

describe("announceRewards", () => {
  it("merges XP, treats and a level-up into one toast", () => {
    expect(announceRewards(rewards({ xp: 50, treats: 2, leveled_up: true, new_level: 2 }))).toBe(true);
    expect(toastTexts()).toEqual(["+50 XP · +2 treats · Level 2"]);
    expect(useToastStore.getState().toasts[0].icon).toBeTruthy();
    expect(fetchXpData).toHaveBeenCalledTimes(1);
  });

  it("only names the rewards that were earned", () => {
    announceRewards(rewards({ xp: 10 }));
    announceRewards(rewards({ treats: 1 }));
    announceRewards(rewards({ xp: 5, leveled_up: true, new_level: 3 }));
    expect(toastTexts()).toEqual(["+10 XP", "+1 treat", "+5 XP · Level 3"]);
  });

  it("shows no toast when only the pet gained XP", () => {
    expect(announceRewards(rewards({ pet_xp: 5 }))).toBe(true);
    expect(toastTexts()).toEqual([]);
    expect(fetchXpData).toHaveBeenCalledTimes(1);
  });

  it("does nothing without rewards", () => {
    expect(announceRewards(null)).toBe(false);
    expect(announceRewards(rewards({}))).toBe(false);
    expect(toastTexts()).toEqual([]);
    expect(fetchXpData).not.toHaveBeenCalled();
  });
});

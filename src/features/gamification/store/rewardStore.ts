import { createElement } from "react";
import { FaBolt, FaBoxOpen, FaCoins, FaTrophy } from "react-icons/fa";
import type { RewardSummary } from "@/core/api/types";
import { useToastStore } from "@/shared/store/toastStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";

type RewardListener = (rewards: RewardSummary) => void;

const listeners = new Set<RewardListener>();

export function subscribeRewards(listener: RewardListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function announceRewards(
  rewards: RewardSummary | null | undefined,
): boolean {
  if (!rewards) return false;
  const empty =
    rewards.xp === 0 &&
    rewards.treats === 0 &&
    rewards.pet_xp === 0 &&
    rewards.chest_tier === null &&
    !rewards.leveled_up;
  if (empty) return false;

  const push = useToastStore.getState().push;
  if (rewards.xp !== 0) {
    push({ icon: createElement(FaBolt, { size: 12 }), text: `+${rewards.xp} XP` });
  }
  if (rewards.treats !== 0) {
    push({
      icon: createElement(FaCoins, { size: 12 }),
      text: `+${rewards.treats} treats`,
    });
  }
  if (rewards.chest_tier) {
    push({
      icon: createElement(FaBoxOpen, { size: 12 }),
      text: `${rewards.chest_tier} chest`,
    });
  }
  if (rewards.leveled_up && rewards.new_level !== null) {
    push({
      icon: createElement(FaTrophy, { size: 12 }),
      text: `Level ${rewards.new_level}`,
    });
  }

  void useXpDataStore.getState().fetchXpData();
  listeners.forEach((listener) => listener(rewards));
  return true;
}

export function announceRewardsAndSyncXp(
  rewards: RewardSummary | null | undefined,
): void {
  if (!announceRewards(rewards)) {
    void useXpDataStore.getState().fetchXpData();
  }
}

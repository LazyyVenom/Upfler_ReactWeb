import { createElement } from "react";
import { FaBolt, FaCoins, FaTrophy } from "@/features/gamification/rewardIcons";
import type { RewardSummary } from "@/core/api/types";
import { useToastStore } from "@/shared/store/toastStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { countLabel } from "@/shared/utils/plural";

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
    !rewards.leveled_up;
  if (empty) return false;

  const leveledUp = rewards.leveled_up && rewards.new_level !== null;
  const parts = [
    rewards.xp !== 0 && `+${rewards.xp} XP`,
    rewards.treats !== 0 && `+${countLabel(rewards.treats, "treat")}`,
    leveledUp && `Level ${rewards.new_level}`,
  ].filter(Boolean);
  if (parts.length > 0) {
    const icon = leveledUp ? FaTrophy : rewards.xp !== 0 ? FaBolt : FaCoins;
    useToastStore
      .getState()
      .push({ icon: createElement(icon, { size: 12 }), text: parts.join(" · ") });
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

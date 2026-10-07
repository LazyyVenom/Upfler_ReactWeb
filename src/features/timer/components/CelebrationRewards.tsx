import React from "react";
import { FaBolt, FaCoins } from "react-icons/fa";
import type { RewardSummary } from "@/core/api/types";

interface CelebrationRewardsProps {
  rewards: RewardSummary | null;
  size?: number;
  className?: string;
}

export const CelebrationRewards: React.FC<CelebrationRewardsProps> = ({
  rewards,
  size = 11,
  className = "",
}) => {
  if (!rewards || (rewards.xp === 0 && rewards.treats === 0)) return null;
  return (
    <div
      className={`flex items-center gap-3 text-ui-text-secondary font-semibold ${className}`}
    >
      {rewards.xp !== 0 && (
        <span className="flex items-center gap-1">
          <FaBolt size={size} />+{rewards.xp} XP
        </span>
      )}
      {rewards.treats !== 0 && (
        <span className="flex items-center gap-1">
          <FaCoins size={size} />+{rewards.treats}
        </span>
      )}
    </div>
  );
};

export default CelebrationRewards;

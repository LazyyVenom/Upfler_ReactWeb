import type { PetAnim } from "../types/pet";

export const PET_ANIM_TIMING: Record<PetAnim, { frames: number; ms: number }> = {
  idle: { frames: 2, ms: 560 },
  happy: { frames: 4, ms: 120 },
  eating: { frames: 4, ms: 220 },
  sleeping: { frames: 2, ms: 900 },
};

export const PET_ANIM_DURATION_MS: Record<"happy" | "eating", number> = {
  happy: 1920,
  eating: 2640,
};

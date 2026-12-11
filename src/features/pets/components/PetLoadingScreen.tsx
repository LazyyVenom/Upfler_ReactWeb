import { useState } from "react";
import type { PetAnim } from "../types/pet";
import { getStageFromLevel } from "../data/petSpecies";
import { usePetStore } from "../store/petStore";
import { LazyPixelPetSvg } from "./LazyPixelPetSvg";

const ACTIVITIES: { anim: PetAnim; text: string }[] = [
  { anim: "eating", text: "Grabbing a snack while this loads" },
  { anim: "happy", text: "Getting your progress ready" },
  { anim: "idle", text: "Warming up your streaks" },
  { anim: "sleeping", text: "Just a sec, waking up" },
];

const DEFAULT_SPECIES = "fox";

export function PetLoadingScreen() {
  const userPets = usePetStore((s) => s.userPets);
  const pet = userPets.find((p) => p.isPrimary) ?? userPets[0];
  const [activity] = useState(() => ACTIVITIES[Math.floor(Math.random() * ACTIVITIES.length)]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full h-full min-h-dvh flex flex-col items-center justify-center gap-4 bg-ui-base p-6"
    >
      <LazyPixelPetSvg
        speciesId={pet?.speciesId ?? DEFAULT_SPECIES}
        stage={pet ? getStageFromLevel(pet.level) : "baby"}
        anim={activity.anim}
        size={112}
      />
      <p className="text-sm text-ui-text-muted animate-pulse">{activity.text}</p>
    </div>
  );
}

export default PetLoadingScreen;

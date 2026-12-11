import React, { useEffect, type CSSProperties } from "react";
import { usePetStore } from "@/features/pets/store/petStore";
import {
  calculatePetMood,
  getStageFromLevel,
} from "@/features/pets/data/petSpecies";
import { LazyPixelPetSvg } from "@/features/pets/components/LazyPixelPetSvg";
import type { PetAnim } from "@/features/pets/types/pet";

export type FocusPetStatus = "idle" | "running" | "paused" | "complete";

interface FocusPetProps {
  status: FocusPetStatus;
  className?: string;
}

const ANIM: Record<FocusPetStatus, PetAnim> = {
  idle: "idle",
  running: "idle",
  paused: "sleeping",
  complete: "happy",
};

const BODY_MOTION: Record<FocusPetStatus, string> = {
  idle: "",
  running: "focus-pet-work",
  paused: "focus-pet-rest",
  complete: "focus-pet-hop",
};

const SPARKS = [
  [-1, -0.35],
  [1, -0.35],
  [-0.75, -0.95],
  [0.75, -0.95],
  [0, -1.15],
  [-1.1, 0.25],
  [1.1, 0.25],
];

function Laptop({ typing }: { typing: boolean }) {
  return (
    <svg
      viewBox="0 0 16 10"
      className="absolute right-0 bottom-[4%] w-[40%] h-auto"
      style={{ shapeRendering: "crispEdges" }}
      aria-hidden="true"
    >
      <rect x={2} y={0} width={12} height={7} fill="var(--ui-border-bold)" />
      <rect x={3} y={1} width={10} height={5} fill="var(--ui-surface-inset)" />
      <rect x={4} y={2} width={6} height={1} fill="var(--ui-text-muted)" />
      <rect x={4} y={4} width={3} height={1} fill="var(--ui-text-muted)" />
      <rect
        x={8}
        y={4}
        width={1}
        height={1}
        fill="var(--ui-text)"
        className={typing ? "focus-pet-cursor" : undefined}
      />
      <rect x={0} y={7} width={16} height={2} fill="var(--ui-border-bold)" />
      <rect x={6} y={7} width={4} height={1} fill="var(--ui-text-faded)" />
    </svg>
  );
}

function Sparks() {
  return (
    <span aria-hidden="true" className="absolute inset-0 pointer-events-none">
      {SPARKS.map(([dx, dy], i) => (
        <span
          key={i}
          className="focus-pet-spark absolute left-1/2 top-1/2 w-[6%] aspect-square bg-ui-accent"
          style={
            {
              "--spark-x": `${dx * 4.5}em`,
              "--spark-y": `${dy * 4.5}em`,
              animationDelay: `${(i % 3) * 0.12}s`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

export const FocusPet: React.FC<FocusPetProps> = ({
  status,
  className = "",
}) => {
  const pet = usePetStore(
    (s) => s.userPets.find((p) => p.isPrimary) ?? s.userPets[0],
  );
  const ensurePets = usePetStore((s) => s.ensurePets);

  useEffect(() => {
    void ensurePets();
  }, [ensurePets]);

  if (!pet) return null;

  const mood = calculatePetMood(pet).mood;
  const showLaptop = status === "running" || status === "idle";

  return (
    <div
      className={`relative shrink-0 aspect-square text-[clamp(0.9rem,3vmin,1.5rem)] ${className}`}
      role="img"
      aria-label={pet.nickname}
    >
      {status === "complete" && <Sparks />}
      <div
        className={`absolute inset-0 ${BODY_MOTION[status]} ${showLaptop ? "-translate-x-[20%] scale-90" : ""}`}
      >
        <LazyPixelPetSvg
          speciesId={pet.speciesId}
          stage={getStageFromLevel(pet.level)}
          mood={
            status === "paused"
              ? "sleepy"
              : mood === "sleepy"
                ? "content"
                : mood
          }
          anim={ANIM[status]}
          className="w-full h-full"
        />
      </div>
      {showLaptop && <Laptop typing={status === "running"} />}
    </div>
  );
};

export default FocusPet;

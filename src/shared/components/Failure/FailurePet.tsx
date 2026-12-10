import type { CSSProperties } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { LazyPixelPetSvg } from "@/features/pets/components/LazyPixelPetSvg";
import { FAILURE_COPY, type FailureCopy } from "./failureCopy";
import type { FailureKind } from "./failureKind";

const QUESTION = ["01110", "10001", "00001", "00110", "00100", "00000", "00100"];

function PixelQuestion({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 5 7"
      width={size}
      height={(size * 7) / 5}
      style={{ shapeRendering: "crispEdges" }}
      aria-hidden="true"
    >
      {QUESTION.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "1" ? (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
          ) : null,
        ),
      )}
    </svg>
  );
}

interface FailurePetProps {
  kind: FailureKind;
  size?: number;
  pet?: FailureCopy["pet"];
  confused?: boolean;
}

export function FailurePet({ kind, size = 128, pet: petOverride, confused: confusedOverride }: FailurePetProps) {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const pet = petOverride ?? FAILURE_COPY[kind].pet;
  const confused = confusedOverride ?? kind === "notFound";
  const still = Boolean(reduce);

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }} aria-hidden="true">
      <div
        className={`absolute inset-0 ${still ? "" : confused ? "failure-pet-sway" : "failure-pet-bob"}`}
        style={{ "--failure-pet-lift": `${-size * 0.04}px` } as CSSProperties}
      >
        <LazyPixelPetSvg
          speciesId={pet.species}
          stage="companion"
          mood={pet.mood}
          anim={pet.anim}
          animated={!still}
          size={size}
        />
      </div>
      {confused && (
        <div
          className={`absolute text-ui-text-muted ${still ? "" : "failure-pet-question"}`}
          style={{ right: size * 0.02, top: size * 0.02, "--failure-pet-lift": `${-size * 0.05}px` } as CSSProperties}
        >
          <PixelQuestion size={Math.max(8, Math.round(size * 0.11))} />
        </div>
      )}
    </div>
  );
}

export default FailurePet;

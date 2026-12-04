import { motion, useReducedMotion } from "motion/react";
import { PixelPetSvg } from "@/features/pets/components/PixelPetSvg";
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
  const reduce = useReducedMotion();
  const pet = petOverride ?? FAILURE_COPY[kind].pet;
  const confused = confusedOverride ?? kind === "notFound";
  const still = Boolean(reduce);

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }} aria-hidden="true">
      <motion.div
        className="absolute inset-0"
        animate={still ? undefined : { y: [0, -size * 0.04, 0], rotate: confused ? [-3, 3, -3] : 0 }}
        transition={{ duration: confused ? 3.2 : 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <PixelPetSvg
          speciesId={pet.species}
          stage="companion"
          mood={pet.mood}
          anim={pet.anim}
          animated={!still}
          size={size}
        />
      </motion.div>
      {confused && (
        <motion.div
          className="absolute text-ui-text-muted"
          style={{ right: size * 0.02, top: size * 0.02 }}
          animate={still ? undefined : { y: [0, -size * 0.05, 0], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <PixelQuestion size={Math.max(8, Math.round(size * 0.11))} />
        </motion.div>
      )}
    </div>
  );
}

export default FailurePet;

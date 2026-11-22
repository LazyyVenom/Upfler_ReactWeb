import React, { useEffect, useMemo, useState } from "react";
import type { PetSpeciesId, PetStage, PetMood, PetAnim } from "../types/pet";
import { composePetFrame, PET_ANIM_TIMING } from "../data/pixelPetFrame";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

interface PixelPetSvgProps {
  speciesId: PetSpeciesId;
  stage: PetStage;
  mood?: PetMood;
  anim?: PetAnim;
  animated?: boolean;
  size?: number;
  className?: string;
}

function usePetAnimFrame(anim: PetAnim, enabled: boolean): number {
  const [tick, setTick] = useState({ anim, frame: 0 });

  useEffect(() => {
    if (!enabled) return;
    const { frames, ms } = PET_ANIM_TIMING[anim];
    let frame = 0;
    const id = window.setInterval(() => {
      frame = (frame + 1) % frames;
      setTick({ anim, frame });
    }, ms);
    return () => window.clearInterval(id);
  }, [anim, enabled]);

  return enabled && tick.anim === anim ? tick.frame : 0;
}

export const PixelPetSvg: React.FC<PixelPetSvgProps> = ({
  speciesId,
  stage,
  mood = "content",
  anim,
  animated = true,
  size = 96,
  className = "",
}) => {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const activeAnim = anim ?? (mood === "sleepy" ? "sleeping" : "idle");
  const frame = usePetAnimFrame(activeAnim, animated && !reduceMotion);
  const rects = useMemo(
    () => composePetFrame(speciesId, stage, mood, activeAnim, frame),
    [speciesId, stage, mood, activeAnim, frame],
  );

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`select-none ${className}`}
      style={{ shapeRendering: "crispEdges" }}
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={r.fill}
          fillOpacity={r.opacity}
        />
      ))}
    </svg>
  );
};

export default PixelPetSvg;

import React, { Fragment, type CSSProperties } from "react";
import { OdometerDigit, type OdometerSize } from "./OdometerDigit";

interface FlipClockProps {
  totalSeconds: number;
  showHours?: boolean;
  size?: OdometerSize;
}

const FLUID_WIDTH: Record<number, string> = {
  2: "min(19vw, 21vh, 14rem)",
  3: "min(11.5vw, 16vh, 10rem)",
};

function pairs(totalSeconds: number, showHours: boolean): number[] {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const seconds = safe % 60;
  if (!showHours) return [Math.min(99, Math.floor(safe / 60)), seconds];
  return [Math.min(99, Math.floor(safe / 3600)), Math.floor((safe % 3600) / 60), seconds];
}

function Separator({ size }: { size: OdometerSize }) {
  const dot =
    size === "fluid"
      ? "w-[calc(var(--digit-w)*0.09)] h-[calc(var(--digit-w)*0.09)]"
      : "w-1.5 h-1.5 sm:w-2 sm:h-2";
  const gap =
    size === "fluid"
      ? "gap-[calc(var(--digit-w)*0.2)] px-[calc(var(--digit-w)*0.06)]"
      : "gap-2 sm:gap-3 px-1 sm:px-2";
  return (
    <div className={`flex flex-col items-center justify-center ${gap}`}>
      <span className={`${dot} rounded-full bg-ui-text-muted/60`} />
      <span className={`${dot} rounded-full bg-ui-text-muted/60`} />
    </div>
  );
}

export const FlipClock: React.FC<FlipClockProps> = ({
  totalSeconds,
  showHours,
  size = "md",
}) => {
  const groups = pairs(totalSeconds, showHours ?? totalSeconds >= 6000);
  const style =
    size === "fluid"
      ? ({ "--digit-w": FLUID_WIDTH[groups.length] } as CSSProperties)
      : undefined;
  const groupGap = size === "fluid" ? "gap-[calc(var(--digit-w)*0.08)]" : "gap-1 sm:gap-1.5";
  const label = groups.map((g) => String(g).padStart(2, "0")).join(":");

  return (
    <div
      role="timer"
      aria-label={label}
      className={`flex items-center ${size === "fluid" ? "gap-[calc(var(--digit-w)*0.08)]" : "gap-2 sm:gap-3"}`}
      style={style}
    >
      {groups.map((value, index) => (
        <Fragment key={index}>
          {index > 0 && <Separator size={size} />}
          <div className={`flex items-center ${groupGap}`} aria-hidden="true">
            <OdometerDigit digit={Math.floor(value / 10)} size={size} />
            <OdometerDigit digit={value % 10} size={size} />
          </div>
        </Fragment>
      ))}
    </div>
  );
};

export default FlipClock;

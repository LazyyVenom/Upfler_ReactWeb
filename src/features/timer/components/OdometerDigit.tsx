import React, { memo } from "react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type OdometerSize = "md" | "fluid";

interface OdometerDigitProps {
  digit: number;
  size?: OdometerSize;
}

const FRAME: Record<OdometerSize, string> = {
  md: "w-14 sm:w-20 md:w-24 h-20 sm:h-28 md:h-36 rounded-2xl",
  fluid:
    "w-[var(--digit-w)] h-[calc(var(--digit-w)*1.4)] rounded-[calc(var(--digit-w)*0.16)]",
};

const GLYPH: Record<OdometerSize, string> = {
  md: "text-4xl sm:text-6xl md:text-7xl",
  fluid: "text-[calc(var(--digit-w)*0.95)]",
};

export const OdometerDigit: React.FC<OdometerDigitProps> = memo(({ digit, size = "md" }) => {
  return (
    <div
      className={`relative ${FRAME[size]} bg-ui-surface border border-ui-border flex items-center justify-center overflow-hidden shadow-2xs select-none`}
    >
      <div
        className="absolute top-0 left-0 right-0 flex flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
        style={{
          transform: `translateY(-${digit * 10}%)`,
          height: "1000%",
        }}
      >
        {DIGITS.map((d) => (
          <div
            key={d}
            className={`w-full h-[10%] flex items-center justify-center font-mono font-black ${GLYPH[size]} text-ui-text tabular-nums leading-none`}
          >
            {d}
          </div>
        ))}
      </div>

      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-ui-border/80 pointer-events-none z-10" />
    </div>
  );
});

OdometerDigit.displayName = "OdometerDigit";
export default OdometerDigit;

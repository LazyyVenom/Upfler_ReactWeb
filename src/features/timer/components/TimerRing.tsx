import React from "react";
import type { TimerMode } from "../store/timerStore";

interface TimerRingProps {
  timeLeftSeconds: number;
  totalDurationSeconds: number;
  isRunning: boolean;
  mode: TimerMode;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const TimerRing: React.FC<TimerRingProps> = ({
  timeLeftSeconds,
  totalDurationSeconds,
  isRunning,
  mode,
  size = 130,
  strokeWidth = 7,
  className = "",
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const fraction = totalDurationSeconds > 0 ? timeLeftSeconds / totalDurationSeconds : 0;
  const strokeDashoffset = circumference * (1 - fraction);

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const strokeColorClass = isBreak ? "stroke-emerald-500 dark:stroke-emerald-400" : "stroke-ui-accent";

  const isLarge = size >= 200;
  const isMedium = size >= 150 && size < 200;
  const timeTextClass = isLarge
    ? "text-5xl lg:text-6xl font-black"
    : isMedium
    ? "text-3xl font-black"
    : "text-2xl font-black";
  const labelTextClass = isLarge
    ? "text-xs uppercase font-extrabold tracking-widest mt-2 text-ui-text-muted"
    : "text-[10px] uppercase font-bold tracking-wider mt-1 text-ui-text-muted";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 transform"
      >
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-ui-surface-overlay/80"
        />

        {/* Animated Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={`transition-all duration-700 ease-linear ${strokeColorClass}`}
          style={{
            filter: isRunning
              ? `drop-shadow(0 0 10px var(--ui-accent-glow, rgba(99, 102, 241, 0.4)))`
              : "none",
          }}
        />
      </svg>

      {/* Center Digital Clock */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="flex items-center gap-1.5">
          {isRunning && (
            <span
              className={`rounded-full animate-ping shrink-0 ${
                isLarge ? "w-2.5 h-2.5" : "w-1.5 h-1.5"
              } ${isBreak ? "bg-emerald-500" : "bg-ui-accent"}`}
            />
          )}
          <span className={`tracking-tight text-ui-text-heading tabular-nums font-mono leading-none ${timeTextClass}`}>
            {timeFormatted}
          </span>
        </div>
        <span className={`leading-none ${labelTextClass}`}>
          {mode === "FOCUS" ? "Focus Sprint" : mode === "SHORT_BREAK" ? "Short Break" : "Long Break"}
        </span>
      </div>
    </div>
  );
};

export default TimerRing;

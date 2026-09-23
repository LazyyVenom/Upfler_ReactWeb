import React from "react";
import { FaCheck } from "react-icons/fa";

export type StoryRingSize = "sm" | "md" | "lg";

interface StoryProgressRingProps {
  percent: number;
  size?: StoryRingSize;
  icon?: React.ReactNode;
  isComplete?: boolean;
  className?: string;
  onClick?: () => void;
  title?: string;
}

const SIZE_CONFIG: Record<
  StoryRingSize,
  {
    outerBox: string;
    viewBox: number;
    radius: number;
    strokeWidth: number;
    innerBox: string;
  }
> = {
  sm: {
    outerBox: "w-9 h-9",
    viewBox: 36,
    radius: 15,
    strokeWidth: 2,
    innerBox: "w-7 h-7",
  },
  md: {
    outerBox: "w-11 h-11",
    viewBox: 44,
    radius: 18.5,
    strokeWidth: 2.5,
    innerBox: "w-8.5 h-8.5",
  },
  lg: {
    outerBox: "w-15 h-15",
    viewBox: 60,
    radius: 25.5,
    strokeWidth: 3,
    innerBox: "w-12 h-12",
  },
};

export const StoryProgressRing: React.FC<StoryProgressRingProps> = ({
  percent,
  size = "md",
  icon,
  isComplete = false,
  className = "",
  onClick,
  title,
}) => {
  const config = SIZE_CONFIG[size];
  const clampedPercent = Math.min(100, Math.max(0, percent));
  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (clampedPercent / 100) * circumference;

  return (
    <div
      onClick={onClick}
      title={title}
      className={`relative flex items-center justify-center shrink-0 ${config.outerBox} ${
        onClick ? "cursor-pointer group" : ""
      } ${className}`}
    >
      {/* SVG Progress Ring */}
      <svg
        className="w-full h-full -rotate-90 transform pointer-events-none"
        viewBox={`0 0 ${config.viewBox} ${config.viewBox}`}
      >
        {/* Background track circle */}
        <circle
          cx={config.viewBox / 2}
          cy={config.viewBox / 2}
          r={config.radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.strokeWidth}
          className="text-ui-border/70"
        />

        {/* Active Progress Story Arc */}
        {clampedPercent > 0 && (
          <circle
            cx={config.viewBox / 2}
            cy={config.viewBox / 2}
            r={config.radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-ui-accent transition-all duration-500 ease-out"
          />
        )}
      </svg>

      {/* Inner Avatar Disc */}
      <div
        className={`absolute inset-0 m-auto flex items-center justify-center rounded-full bg-ui-surface-raised border border-ui-border shadow-2xs transition-transform duration-200 ${
          config.innerBox
        } ${onClick ? "group-hover:scale-105 group-hover:border-ui-border-bold" : ""}`}
      >
        {icon}
      </div>

      {/* Checkmark Badge for Complete Story */}
      {isComplete && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-ui-accent text-ui-accent-contrast flex items-center justify-center shadow-xs text-[8px] sm:text-[9px]">
          <FaCheck size={7} />
        </div>
      )}
    </div>
  );
};

export default StoryProgressRing;

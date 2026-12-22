import React from "react";
import { FaCheck } from "react-icons/fa";

const VIEW_BOX = 44;
const RADIUS = 18.5;
const STROKE_WIDTH = 2.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface StoryProgressRingProps {
  percent: number;
  icon?: React.ReactNode;
  isComplete?: boolean;
  onClick?: () => void;
  title?: string;
}

export const StoryProgressRing: React.FC<StoryProgressRingProps> = ({
  percent,
  icon,
  isComplete = false,
  onClick,
  title,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, percent));
  const strokeDashoffset = CIRCUMFERENCE - (clampedPercent / 100) * CIRCUMFERENCE;

  return (
    <div
      onClick={onClick}
      title={title}
      className={`relative flex items-center justify-center shrink-0 w-11 h-11 ${
        onClick ? "cursor-pointer group" : ""
      }`}
    >
      <svg
        className="w-full h-full -rotate-90 transform pointer-events-none"
        viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
      >
        <circle
          cx={VIEW_BOX / 2}
          cy={VIEW_BOX / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE_WIDTH}
          className="text-ui-border/70"
        />

        {clampedPercent > 0 && (
          <circle
            cx={VIEW_BOX / 2}
            cy={VIEW_BOX / 2}
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-ui-accent transition-all duration-500 ease-out"
          />
        )}
      </svg>

      <div
        className={`absolute inset-0 m-auto flex items-center justify-center rounded-full bg-ui-surface-raised border border-ui-border shadow-2xs transition-transform duration-200 w-8.5 h-8.5 ${
          onClick ? "group-hover:scale-105 group-hover:border-ui-border-bold" : ""}`}
      >
        {icon}
      </div>

      {isComplete && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-ui-accent text-ui-accent-contrast flex items-center justify-center shadow-xs text-[8px] sm:text-[9px]">
          <FaCheck size={7} />
        </div>
      )}
    </div>
  );
};

export default StoryProgressRing;

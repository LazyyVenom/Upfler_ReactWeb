import React from "react";

export type ProgressCapsuleSize = "xs" | "sm" | "md";

export interface ProgressCapsuleProps {
  value: number;
  max?: number;
  size?: ProgressCapsuleSize;
  className?: string;
  barClassName?: string;
}

const HEIGHT_CLASSES: Record<ProgressCapsuleSize, string> = {
  xs: "h-1",
  sm: "h-1.5",
  md: "h-2",
};

export const ProgressCapsule: React.FC<ProgressCapsuleProps> = ({
  value,
  max = 100,
  size = "xs",
  className = "",
  barClassName = "",
}) => {
  const percent =
    max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div
      className={`w-full bg-ui-surface-overlay/80 rounded-full overflow-hidden ${HEIGHT_CLASSES[size]} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out bg-ui-accent ${barClassName}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

export default ProgressCapsule;

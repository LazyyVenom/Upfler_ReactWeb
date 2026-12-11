import React, { useState, type ReactNode } from "react";
import { FaPause, FaPlay, FaStop } from "react-icons/fa";

type ControlsSize = "md" | "lg";

export interface EndAction {
  prompt: string;
  onConfirm: () => void;
}

interface SessionControlsProps {
  isRunning: boolean;
  startLabel: string;
  onStart: () => void;
  onPause: () => void;
  tone?: "accent" | "success";
  end?: EndAction | null;
  size?: ControlsSize;
  children?: ReactNode;
}

const PRIMARY_SIZE: Record<ControlsSize, string> = {
  md: "px-10 py-3.5 text-sm min-w-[170px]",
  lg: "px-7 sm:px-10 py-4 text-base min-w-[150px] sm:min-w-[180px]",
};

const SECONDARY_SIZE: Record<ControlsSize, string> = {
  md: "px-5 py-3.5 text-sm",
  lg: "px-5 sm:px-6 py-4 text-base",
};

const SECONDARY =
  "rounded-full font-semibold flex items-center justify-center gap-2 border border-ui-border bg-ui-surface text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold transition-all cursor-pointer active:scale-95";

interface SecondaryControlProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  size?: ControlsSize;
}

export const SecondaryControl: React.FC<SecondaryControlProps> = ({
  icon,
  label,
  onClick,
  size = "md",
}) => (
  <button type="button" onClick={onClick} className={`${SECONDARY} ${SECONDARY_SIZE[size]}`}>
    {icon}
    <span>{label}</span>
  </button>
);

export const SessionControls: React.FC<SessionControlsProps> = ({
  isRunning,
  startLabel,
  onStart,
  onPause,
  tone = "accent",
  end,
  size = "md",
  children,
}) => {
  const [confirming, setConfirming] = useState(false);
  const canEnd = !!end && !isRunning;

  if (confirming && canEnd) {
    return (
      <div role="group" aria-label="End session" className="flex flex-col items-center gap-3">
        <span className="text-sm text-ui-text-muted text-center">{end.prompt}</span>
        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => setConfirming(false)}
            className={`${SECONDARY} ${SECONDARY_SIZE[size]}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              end.onConfirm();
            }}
            className={`${SECONDARY_SIZE[size]} rounded-full font-bold flex items-center justify-center gap-2 bg-ui-danger text-ui-danger-contrast hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95`}
          >
            <FaStop size={11} />
            <span>End session</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={isRunning ? onPause : onStart}
        className={`${PRIMARY_SIZE[size]} rounded-full font-bold tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
          isRunning
            ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-surface-raised hover:border-ui-border-bold"
            : tone === "success"
              ? "bg-ui-success text-ui-text-inverse hover:opacity-90"
              : "bg-ui-accent text-ui-accent-contrast hover:opacity-90"
        }`}
      >
        {isRunning ? <FaPause size={13} /> : <FaPlay size={13} className="ml-0.5" />}
        <span>{isRunning ? "Pause" : startLabel}</span>
      </button>
      {canEnd && (
        <SecondaryControl
          icon={<FaStop size={11} />}
          label="End"
          onClick={() => setConfirming(true)}
          size={size}
        />
      )}
      {children}
    </div>
  );
};

export default SessionControls;

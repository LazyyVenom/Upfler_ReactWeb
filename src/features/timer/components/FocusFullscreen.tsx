import React, { type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { FaCompress, FaExpand } from "react-icons/fa";
import { useWakeLock } from "@/shared/hooks/useWakeLock";
import { FocusPet, type FocusPetStatus } from "./FocusPet";

interface FocusFullscreenProps {
  ref: Ref<HTMLDivElement>;
  onExit: () => void;
  title: string;
  subtitle?: string | null;
  status: FocusPetStatus;
  clock: ReactNode;
  progress?: { percent: number; tone: "accent" | "success" } | null;
  note?: string | null;
  controls: ReactNode;
}

export const FullscreenToggle: React.FC<{ onClick: () => void }> = ({
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Full screen"
    title="Full screen"
    className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 size-10 rounded-full flex items-center justify-center text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer active:scale-95"
  >
    <FaExpand size={14} />
  </button>
);

export const FocusFullscreen: React.FC<FocusFullscreenProps> = ({
  ref,
  onExit,
  title,
  subtitle,
  status,
  clock,
  progress,
  note,
  controls,
}) => {
  useWakeLock(status === "running");

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} full screen`}
      className="fixed inset-0 z-[120] flex flex-col bg-ui-base text-ui-text select-none overflow-hidden pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),1rem)] pl-[max(env(safe-area-inset-left),1rem)] pr-[max(env(safe-area-inset-right),1rem)]"
    >
      <header className="flex items-center justify-between gap-3 shrink-0">
        <div className="flex flex-col min-w-0 pl-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-ui-text-muted">
            {title}
          </span>
          {subtitle &&
            subtitle.trim().toLowerCase() !== title.trim().toLowerCase() && (
              <span className="text-sm font-semibold text-ui-text truncate">
                {subtitle}
              </span>
            )}
        </div>
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit full screen"
          title="Exit full screen"
          className="size-11 shrink-0 rounded-full flex items-center justify-center border border-ui-border bg-ui-surface text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold transition-colors cursor-pointer active:scale-95"
        >
          <FaCompress size={15} />
        </button>
      </header>

      <main className="flex-1 min-h-0 flex flex-col items-center justify-center gap-[clamp(1rem,4vh,2.5rem)] [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:gap-[6vw]">
        <FocusPet
          status={status}
          className="w-[clamp(6rem,22vh,12rem)] [@media(max-height:520px)]:w-[clamp(5rem,30vh,8rem)]"
        />
        <div className="flex flex-col items-center gap-[clamp(0.75rem,3vh,1.75rem)]">
          {clock}
          {progress && (
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress.percent)}
              className="w-[min(70vw,28rem)] h-1.5 rounded-full bg-ui-surface-overlay overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-linear motion-reduce:transition-none ${
                  progress.tone === "success" ? "bg-ui-success" : "bg-ui-accent"
                }`}
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          )}
          {note && (
            <span className="text-sm font-semibold text-ui-text-muted">
              {note}
            </span>
          )}
        </div>
      </main>

      <footer className="shrink-0 flex justify-center pt-3">{controls}</footer>
    </div>,
    document.body,
  );
};

export default FocusFullscreen;

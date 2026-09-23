import React, { useEffect } from "react";
import { useTimerStore } from "../store/timerStore";
import {
  FaPlay,
  FaPause,
  FaPaw,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";

export const FocusStage: React.FC = () => {
  const {
    mode,
    durationMinutes,
    timeLeftSeconds,
    isRunning,
    lastCelebration,
    start,
    pause,
    tick,
    dismissCelebration,
  } = useTimerStore();

  // Global ticker
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      tick();
    }, 500);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const totalDurationSeconds = durationMinutes * 60;
  const isStarted = timeLeftSeconds < totalDurationSeconds;

  const minutes = String(Math.floor(timeLeftSeconds / 60)).padStart(2, "0");
  const seconds = String(timeLeftSeconds % 60).padStart(2, "0");
  const progressPct =
    totalDurationSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((totalDurationSeconds - timeLeftSeconds) / totalDurationSeconds) *
              100
          )
        )
      : 0;

  return (
    <div className="w-full flex flex-col items-center justify-center gap-10 py-16 sm:py-24 px-6 sm:px-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden select-none">
      {/* Super Modern Digital Timer Display */}
      <div className="flex flex-col items-center gap-4">
        {/* Subtle State Indicator */}
        <div className="flex items-center gap-2">
          {isRunning && (
            <span
              className={`w-2 h-2 rounded-full animate-ping ${
                isBreak ? "bg-emerald-500" : "bg-ui-accent"
              }`}
            />
          )}
          <span className="text-xs uppercase font-extrabold tracking-widest text-ui-text-muted">
            {isBreak ? (mode === "LONG_BREAK" ? "Long Break" : "Short Break") : "Focus"}
          </span>
        </div>

        {/* Big Bold Monospace Typography */}
        <div className="flex items-baseline font-mono text-7xl sm:text-8xl md:text-9xl font-black text-ui-text-heading tabular-nums tracking-tighter leading-none">
          <span>{minutes}</span>
          <span className={isRunning ? "opacity-50 animate-pulse mx-1" : "opacity-40 mx-1"}>
            :
          </span>
          <span>{seconds}</span>
        </div>

        {/* Modern Razor-Thin Linear Progress Line */}
        <div className="w-48 sm:w-64 h-1 rounded-full bg-ui-surface-overlay overflow-hidden mt-2">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              isBreak ? "bg-emerald-500" : "bg-ui-accent"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Primary Play / Pause Pill Button */}
      <div className="flex items-center justify-center relative z-10">
        <button
          type="button"
          onClick={isRunning ? pause : start}
          className={`px-10 py-3.5 rounded-full font-bold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs active:scale-95 min-w-[170px] ${
            isRunning
              ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-surface-raised hover:border-ui-border-bold"
              : isBreak
              ? "bg-emerald-500 text-white hover:bg-emerald-600"
              : "bg-ui-accent text-ui-accent-contrast hover:opacity-90"
          }`}
        >
          {isRunning ? (
            <>
              <FaPause size={13} />
              <span>Pause</span>
            </>
          ) : (
            <>
              <FaPlay size={13} className="ml-0.5" />
              <span>
                {isBreak
                  ? "Start Break"
                  : isStarted
                  ? "Resume"
                  : "Start Focus"}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Session Finished Celebration Banner (only shown upon completion) */}
      {lastCelebration && (
        <div className="w-full max-w-xl mx-auto p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-start justify-between gap-3 animate-fadeIn relative z-10 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
              <FaCheckCircle size={16} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Focus Session Completed!
              </span>
              <span className="text-xs text-ui-text">
                Successfully logged <strong>{lastCelebration.formattedAmount}</strong> to{" "}
                <strong>{lastCelebration.habitName}</strong>.
              </span>
              <div className="flex items-center gap-2 mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <FaPaw size={11} />
                <span>+{lastCelebration.petXp} Pet XP &middot; +{lastCelebration.petTreats} Treats awarded!</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissCelebration}
            className="text-ui-text-muted hover:text-ui-text p-1 cursor-pointer shrink-0"
          >
            <FaTimes size={12} />
          </button>
        </div>
      )}
    </div>
  );
};

export default FocusStage;

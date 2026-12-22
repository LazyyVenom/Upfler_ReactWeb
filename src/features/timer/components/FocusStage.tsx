import React, { useEffect, useState, useRef } from "react";
import { MIN_RECORD_SECONDS, useTimerStore } from "../store/timerStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { AttachHabitPicker } from "./AttachHabitPicker";
import { CelebrationRewards } from "./CelebrationRewards";
import FocusSettingsPopover from "./FocusSettingsPopover";
import { FlipClock } from "./FlipClock";
import { SecondaryControl, SessionControls, type EndAction } from "./SessionControls";
import { FocusFullscreen, FullscreenToggle } from "./FocusFullscreen";
import type { FocusPetStatus } from "./FocusPet";
import { useFullscreen } from "@/shared/hooks/useFullscreen";
import { formatDuration } from "../utils/duration";
import {
  FaTimes,
  FaCheckCircle,
  FaForward,
} from "react-icons/fa";

const MODE_TITLE = {
  FOCUS: "Focus",
  SHORT_BREAK: "Short break",
  LONG_BREAK: "Long break",
} as const;

export const FocusStage: React.FC = () => {
  const mode = useTimerStore((s) => s.mode);
  const durationMinutes = useTimerStore((s) => s.durationMinutes);
  const timeLeftSeconds = useTimerStore((s) => s.timeLeftSeconds);
  const isRunning = useTimerStore((s) => s.isRunning);
  const sessionStartedAt = useTimerStore((s) => s.sessionStartedAt);
  const durationLocked = useTimerStore((s) => s.isRunning || s.sessionStartedAt !== null);
  const selectedHabitId = useTimerStore((s) => s.selectedHabitId);
  const lastCelebration = useTimerStore((s) => s.lastCelebration);
  const justCompleted = useTimerStore((s) => s.lastCompletedAt !== null);
  const start = useTimerStore((s) => s.start);
  const pause = useTimerStore((s) => s.pause);
  const endSession = useTimerStore((s) => s.endSession);
  const skipBreak = useTimerStore((s) => s.skipBreak);
  const setCustomMinutes = useTimerStore((s) => s.setCustomMinutes);
  const selectHabit = useTimerStore((s) => s.selectHabit);
  const dismissCelebration = useTimerStore((s) => s.dismissCelebration);

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const habitsLoaded = useUserHabitDataStore((s) => s.loaded);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customInputValue, setCustomInputValue] = useState(String(durationMinutes));
  const customRef = useRef<HTMLDivElement>(null);
  const {
    ref: fullscreenRef,
    active: isFullscreen,
    enter: enterFullscreen,
    exit: exitFullscreen,
  } = useFullscreen<HTMLDivElement>();

  useEffect(() => {
    if (!habitsLoaded) void fetchUserHabit();
  }, [habitsLoaded, fetchUserHabit]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (customRef.current && !customRef.current.contains(e.target as Node)) {
        setIsCustomOpen(false);
      }
    }
    if (isCustomOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isCustomOpen]);

  const attachedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const totalDurationSeconds = durationMinutes * 60;
  const isStarted = sessionStartedAt !== null;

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

  const focusedSeconds = Math.max(0, totalDurationSeconds - timeLeftSeconds);
  const endAction: EndAction | null =
    !isBreak && isStarted
      ? {
          prompt:
            focusedSeconds >= MIN_RECORD_SECONDS
              ? `Save ${formatDuration(focusedSeconds)} as a partial session?`
              : "End without saving?",
          onConfirm: () => void endSession(),
        }
      : null;

  const petStatus: FocusPetStatus = isRunning
    ? "running"
    : justCompleted
      ? "complete"
      : isStarted
        ? "paused"
        : "idle";

  const renderControls = (size: "md" | "lg") => (
    <SessionControls
      isRunning={isRunning}
      startLabel={isBreak ? "Start Break" : isStarted ? "Resume" : "Start"}
      tone={isBreak ? "success" : "accent"}
      onStart={start}
      onPause={pause}
      end={endAction}
      size={size}
    >
      {isBreak && !isRunning && (
        <SecondaryControl
          icon={<FaForward size={12} />}
          label="Skip Break"
          onClick={skipBreak}
          size={size}
        />
      )}
    </SessionControls>
  );

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="w-full flex flex-col items-center justify-center gap-8 py-14 sm:py-20 px-6 sm:px-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden select-none">
      <FullscreenToggle onClick={enterFullscreen} />
      <div className="flex flex-col items-center gap-6">
        <FlipClock totalSeconds={timeLeftSeconds} />

        <div className="w-48 sm:w-64 h-1 rounded-full bg-ui-surface-overlay overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              isBreak ? "bg-ui-success" : "bg-ui-accent"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="relative z-10">{renderControls("md")}</div>
    </div>

    {isFullscreen && (
      <FocusFullscreen
        ref={fullscreenRef}
        onExit={exitFullscreen}
        title={MODE_TITLE[mode]}
        subtitle={attachedHabit?.name}
        status={petStatus}
        clock={<FlipClock totalSeconds={timeLeftSeconds} size="fluid" />}
        progress={{ percent: progressPct, tone: isBreak ? "success" : "accent" }}
        note={justCompleted && !isRunning ? "Focus session complete" : null}
        controls={renderControls("lg")}
      />
    )}

    <div className="flex flex-wrap items-center justify-center gap-2.5 relative z-10">
        <div ref={customRef} className="relative">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-ui-surface border border-ui-border text-xs shadow-2xs">
            {[15, 25, 60].map((mins) => {
              const isSelected = durationMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  disabled={durationLocked}
                  onClick={() => {
                    setIsCustomOpen(false);
                    setCustomMinutes(mins);
                  }}
                  className={`px-3 py-1.5 max-sm:min-h-10 rounded-xl font-semibold transition-all cursor-pointer tabular-nums text-xs ${
                    isSelected
                      ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-xs font-bold"
                      : "text-ui-text-muted hover:text-ui-text"
                  } ${durationLocked ? "opacity-40 cursor-not-allowed" : ""}`}
                >
                  {mins}m
                </button>
              );
            })}

            <button
              type="button"
              disabled={durationLocked}
              onClick={() => {
                setCustomInputValue(String(durationMinutes));
                setIsCustomOpen(!isCustomOpen);
              }}
              className={`px-3 py-1.5 max-sm:min-h-10 rounded-xl font-semibold transition-all cursor-pointer text-xs ${
                ![15, 25, 60].includes(durationMinutes)
                  ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-xs font-bold"
                  : isCustomOpen
                  ? "bg-ui-surface-raised text-ui-text border border-ui-border shadow-xs font-bold"
                  : "text-ui-text-muted hover:text-ui-text"
              } ${durationLocked ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              {![15, 25, 60].includes(durationMinutes) ? `${durationMinutes}m` : "Custom"}
            </button>
          </div>

          {isCustomOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 top-full mt-2 z-50 w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-3 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-ui-text border-b border-ui-border/60 pb-2">
                <span>Set Duration</span>
                <button
                  type="button"
                  onClick={() => setIsCustomOpen(false)}
                  className="text-ui-text-muted hover:text-ui-text p-0.5 cursor-pointer"
                >
                  <FaTimes size={11} />
                </button>
              </div>

              <div className="flex items-center justify-center gap-2.5 py-1">
                <button
                  type="button"
                  onClick={() =>
                    setCustomInputValue((prev) =>
                      String(Math.max(1, (parseInt(prev, 10) || 25) - 5))
                    )
                  }
                  className="w-8 h-8 rounded-xl bg-ui-surface hover:bg-ui-hover border border-ui-border text-ui-text flex items-center justify-center font-bold text-base transition-colors cursor-pointer select-none"
                  title="-5 mins"
                >
                  &minus;
                </button>

                <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-ui-surface border border-ui-border focus-within:border-ui-accent transition-colors">
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={customInputValue}
                    onChange={(e) => setCustomInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = parseInt(customInputValue, 10);
                        if (!isNaN(val) && val > 0) {
                          setCustomMinutes(val);
                          setIsCustomOpen(false);
                        }
                      } else if (e.key === "Escape") {
                        setIsCustomOpen(false);
                      }
                    }}
                    autoFocus
                    className="w-12 text-center text-base font-bold text-ui-text bg-transparent outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs font-semibold text-ui-text-muted">mins</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCustomInputValue((prev) =>
                      String(Math.min(180, (parseInt(prev, 10) || 25) + 5))
                    )
                  }
                  className="w-8 h-8 rounded-xl bg-ui-surface hover:bg-ui-hover border border-ui-border text-ui-text flex items-center justify-center font-bold text-base transition-colors cursor-pointer select-none"
                  title="+5 mins"
                >
                  +
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold text-ui-text-muted uppercase tracking-wider">
                  Quick Presets
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {[5, 10, 30, 45, 90].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setCustomInputValue(String(mins))}
                      className={`py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        customInputValue === String(mins)
                          ? "bg-ui-accent/15 border-ui-accent/40 text-ui-accent font-bold"
                          : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const val = parseInt(customInputValue, 10);
                  if (!isNaN(val) && val > 0) {
                    setCustomMinutes(val);
                    setIsCustomOpen(false);
                  }
                }}
                className="w-full py-2 rounded-xl bg-ui-accent hover:opacity-90 text-ui-accent-contrast font-bold text-xs transition-opacity cursor-pointer shadow-xs text-center"
              >
                Set to {customInputValue || 25} minutes
              </button>
            </div>
          )}
        </div>

        <AttachHabitPicker
          selectedHabitId={selectedHabitId}
          onSelect={selectHabit}
          unitOf={(habit) => habit.unit_abbreviation ?? habit.unit_name}
        />
        <FocusSettingsPopover />
      </div>

      {lastCelebration && (
        <div className="w-full max-w-xl mx-auto p-4 rounded-2xl border border-ui-border bg-ui-surface flex items-start justify-between gap-3 relative z-10 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-ui-success/10 text-ui-success flex items-center justify-center shrink-0 mt-0.5">
              <FaCheckCircle size={16} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-ui-text">
                Session Completed
              </span>
              <span className="text-xs text-ui-text">
                <strong>{lastCelebration.formattedAmount}</strong> to{" "}
                <strong>{lastCelebration.habitName}</strong>
              </span>
              <CelebrationRewards
                rewards={lastCelebration.rewards}
                className="mt-1 text-xs"
              />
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

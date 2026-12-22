import React, { useEffect } from "react";
import { MIN_RECORD_SECONDS, useStopwatchStore } from "../store/stopwatchStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { AttachHabitPicker } from "./AttachHabitPicker";
import { CelebrationRewards } from "./CelebrationRewards";
import { FlipClock } from "./FlipClock";
import { SecondaryControl, SessionControls, type EndAction } from "./SessionControls";
import { FocusFullscreen, FullscreenToggle } from "./FocusFullscreen";
import { useFullscreen } from "@/shared/hooks/useFullscreen";
import { formatDuration } from "../utils/duration";
import {
  FaRedo,
  FaCheck,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";

export const StopwatchStage: React.FC = () => {
  const elapsedSeconds = useStopwatchStore((s) => s.elapsedSeconds);
  const isRunning = useStopwatchStore((s) => s.isRunning);
  const selectedHabitId = useStopwatchStore((s) => s.selectedHabitId);
  const lastCelebration = useStopwatchStore((s) => s.lastCelebration);
  const start = useStopwatchStore((s) => s.start);
  const pause = useStopwatchStore((s) => s.pause);
  const reset = useStopwatchStore((s) => s.reset);
  const selectHabit = useStopwatchStore((s) => s.selectHabit);
  const logAndReset = useStopwatchStore((s) => s.logAndReset);
  const dismissCelebration = useStopwatchStore((s) => s.dismissCelebration);

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const habitsLoaded = useUserHabitDataStore((s) => s.loaded);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const {
    ref: fullscreenRef,
    active: isFullscreen,
    enter: enterFullscreen,
    exit: exitFullscreen,
  } = useFullscreen<HTMLDivElement>();

  useEffect(() => {
    if (!habitsLoaded) void fetchUserHabit();
  }, [habitsLoaded, fetchUserHabit]);

  const attachedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  const showHours = elapsedSeconds >= 3600;
  const endAction: EndAction | null =
    elapsedSeconds > 0
      ? {
          prompt:
            elapsedSeconds < MIN_RECORD_SECONDS
              ? "End without saving?"
              : attachedHabit
                ? `Log ${formatDuration(elapsedSeconds)} to ${attachedHabit.name}?`
                : `Save ${formatDuration(elapsedSeconds)} to history?`,
          onConfirm: () => void logAndReset(),
        }
      : null;

  const renderControls = (size: "md" | "lg", withEnd: boolean) => (
    <SessionControls
      isRunning={isRunning}
      startLabel={elapsedSeconds > 0 ? "Resume" : "Start"}
      onStart={start}
      onPause={pause}
      end={withEnd ? endAction : null}
      size={size}
    >
      {!withEnd && !isRunning && elapsedSeconds > 0 && (
        <SecondaryControl
          icon={<FaRedo size={11} />}
          label="Reset"
          onClick={() => reset()}
          size={size}
        />
      )}
    </SessionControls>
  );

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="w-full flex flex-col items-center justify-center gap-8 py-14 sm:py-20 px-6 sm:px-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden select-none">
        <FullscreenToggle onClick={enterFullscreen} />
        <FlipClock totalSeconds={elapsedSeconds} showHours={showHours} />

        <div className="relative z-10">{renderControls("md", false)}</div>
      </div>

      {isFullscreen && (
        <FocusFullscreen
          ref={fullscreenRef}
          onExit={exitFullscreen}
          title="Stopwatch"
          subtitle={attachedHabit?.name}
          status={isRunning ? "running" : elapsedSeconds > 0 ? "paused" : "idle"}
          clock={<FlipClock totalSeconds={elapsedSeconds} showHours={showHours} size="fluid" />}
          controls={renderControls("lg", true)}
        />
      )}

      <div className="flex flex-wrap items-center justify-center gap-2.5 relative z-10">
        <AttachHabitPicker
          selectedHabitId={selectedHabitId}
          onSelect={selectHabit}
          unitOf={(habit) => habit.unit_abbreviation || "m"}
        />

        {!isRunning && elapsedSeconds >= 60 && selectedHabitId && attachedHabit && (
          <button
            type="button"
            onClick={logAndReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-ui-success hover:opacity-90 text-ui-text-inverse text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <FaCheck size={11} />
            <span>Finish &amp; Log {Math.floor(elapsedSeconds / 60)}m</span>
          </button>
        )}

        {!isRunning && elapsedSeconds >= 10 && !selectedHabitId && (
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-ui-accent hover:opacity-90 text-ui-accent-contrast text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
            title="Save session to history"
          >
            <FaCheck size={11} />
            <span>Save Session</span>
          </button>
        )}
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

export default StopwatchStage;

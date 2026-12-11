import React, { useEffect, useState, useRef, useMemo } from "react";
import { MIN_RECORD_SECONDS, useStopwatchStore } from "../store/stopwatchStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { ProgressCapsule } from "@/shared/components/Progress";
import { CardItem } from "@/shared/components/Card";
import { CelebrationRewards } from "./CelebrationRewards";
import { FlipClock } from "./FlipClock";
import { SecondaryControl, SessionControls, type EndAction } from "./SessionControls";
import { FocusFullscreen, FullscreenToggle } from "./FocusFullscreen";
import { useFullscreen } from "@/shared/hooks/useFullscreen";
import { formatDuration } from "../utils/duration";
import {
  FaRedo,
  FaPaperclip,
  FaCheck,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";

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

  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const attachRef = useRef<HTMLDivElement>(null);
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
      if (attachRef.current && !attachRef.current.contains(e.target as Node)) {
        setIsAttachOpen(false);
      }
    }
    if (isAttachOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isAttachOpen]);

  const timeBasedHabits = useMemo(() => {
    return sortHabitsByTimeDetection(userHabits).detected;
  }, [userHabits]);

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
        <div ref={attachRef} className="relative">
          {attachedHabit ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-ui-surface border border-ui-accent/40 text-xs shadow-2xs group">
              <button
                type="button"
                onClick={() => setIsAttachOpen(!isAttachOpen)}
                className="flex items-center gap-1.5 text-ui-accent font-semibold hover:opacity-85 cursor-pointer max-w-[170px] sm:max-w-[220px] truncate"
                title={`Attached: ${attachedHabit.name}`}
              >
                {(() => {
                  const AttachedIcon = getHabitIconComponent(attachedHabit.name);
                  return <AttachedIcon size={12} className="shrink-0 text-ui-accent" />;
                })()}
                <span className="truncate">{attachedHabit.name}</span>
              </button>
              <button
                type="button"
                onClick={() => selectHabit(null)}
                title="Detach habit"
                className="text-ui-text-muted hover:text-ui-text p-0.5 cursor-pointer shrink-0 transition-colors"
              >
                <FaTimes size={10} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAttachOpen(!isAttachOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-ui-surface border border-ui-border hover:border-ui-border-bold text-xs text-ui-text-muted hover:text-ui-text transition-all cursor-pointer shadow-2xs group"
              title="Attach time-based habit"
            >
              <FaPaperclip size={11} className="rotate-45 group-hover:text-ui-accent transition-colors" />
              <span className="font-semibold">Attach Habit</span>
            </button>
          )}

          {isAttachOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 top-full mt-2 z-50 w-80 max-w-[calc(100vw-2.5rem)] max-h-72 overflow-y-auto rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-2.5 flex flex-col gap-1.5 backdrop-blur-md">
              <div className="px-2 py-1 text-[11px] font-bold text-ui-text-muted flex items-center justify-between border-b border-ui-border/60 pb-1.5 mb-0.5">
                <span>Attach Time-Based Habit</span>
                <span className="text-[10px] font-medium text-ui-text-muted">
                  {timeBasedHabits.length} available
                </span>
              </div>

              {timeBasedHabits.length === 0 ? (
                <div className="p-4 text-center text-xs text-ui-text-muted">
                  No time-based habits found.
                </div>
              ) : (
                timeBasedHabits.map(({ habit }) => {
                  const isSelected = habit.template_id === selectedHabitId;
                  const Icon = getHabitIconComponent(habit.name);
                  const isCompleted =
                    habit.target_value > 0 && habit.value >= habit.target_value;

                  return (
                    <CardItem
                      key={habit.template_id}
                      as="button"
                      onClick={() => {
                        selectHabit(isSelected ? null : habit.template_id);
                        setIsAttachOpen(false);
                      }}
                      variant={isSelected ? "highlighted" : isCompleted ? "completed" : "default"}
                      size="sm"
                      className={`flex flex-col gap-1.5 text-left cursor-pointer transition-all ${
                        isSelected ? "ring-1 ring-ui-accent border-ui-accent bg-ui-accent/[0.04]" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0 w-full">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? "text-ui-accent"
                                : "text-ui-text-muted group-hover:text-ui-text"
                            }`}
                          >
                            <Icon size={12} />
                          </div>
                          <span
                            className={`text-xs font-semibold truncate transition-colors ${
                              isSelected
                                ? "text-ui-accent font-bold"
                                : "text-ui-text group-hover:text-ui-accent"
                            }`}
                            title={habit.name}
                          >
                            {habit.name}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="text-[10px] font-bold text-ui-accent shrink-0 px-1.5 py-0.5 rounded-md bg-ui-accent/10 border border-ui-accent/20">
                            Attached
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 w-full">
                        <div className="flex-1">
                          <ProgressCapsule
                            value={habit.value}
                            max={habit.target_value}
                            size="xs"
                          />
                        </div>

                        <div className="flex items-center gap-1 shrink-0 text-[11px] font-medium tabular-nums leading-none text-ui-text-muted">
                          <span className="font-semibold text-ui-text text-xs">
                            {formatAmount(habit.value)}
                          </span>
                          <span>
                            /{formatAmount(habit.target_value)} {unitLabel(habit.target_value, habit.unit_abbreviation || "m")}
                          </span>
                          {isCompleted && (
                            <FaCheck size={8} className="text-ui-accent ml-0.5" />
                          )}
                        </div>
                      </div>
                    </CardItem>
                  );
                })
              )}

              {selectedHabitId && (
                <button
                  type="button"
                  onClick={() => {
                    selectHabit(null);
                    setIsAttachOpen(false);
                  }}
                  className="mt-1 pt-1.5 border-t border-ui-border/60 text-center text-xs text-ui-danger hover:underline cursor-pointer"
                >
                  Detach Habit
                </button>
              )}
            </div>
          )}
        </div>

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

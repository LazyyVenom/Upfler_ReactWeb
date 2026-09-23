import React, { useEffect, useState, useRef, useMemo } from "react";
import { useStopwatchStore } from "../store/stopwatchStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { ProgressCapsule } from "@/shared/components/Progress";
import { CardItem } from "@/shared/components/Card";
import { OdometerDigit } from "./OdometerDigit";
import {
  FaPlay,
  FaPause,
  FaRedo,
  FaPaperclip,
  FaCheck,
  FaTimes,
  FaCheckCircle,
  FaPaw,
} from "react-icons/fa";

export const StopwatchStage: React.FC = () => {
  const {
    elapsedSeconds,
    isRunning,
    selectedHabitId,
    lastCelebration,
    start,
    pause,
    reset,
    tick,
    selectHabit,
    logAndReset,
    dismissCelebration,
  } = useStopwatchStore();

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const attachRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userHabits || userHabits.length === 0) {
      fetchUserHabit();
    }
  }, [userHabits, fetchUserHabit]);

  // Global ticker
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      tick();
    }, 500);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  // Close attach dropdown on outside click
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

  // Only time-based habits
  const timeBasedHabits = useMemo(() => {
    return sortHabitsByTimeDetection(userHabits).detected;
  }, [userHabits]);

  const attachedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  // Time calculations
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const h1 = Math.floor(hours / 10);
  const h2 = hours % 10;
  const m1 = Math.floor(minutes / 10);
  const m2 = minutes % 10;
  const s1 = Math.floor(seconds / 10);
  const s2 = seconds % 10;

  const formatLapTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Stopwatch Stage Main Card */}
      <div className="w-full flex flex-col items-center justify-center gap-8 py-14 sm:py-20 px-6 sm:px-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden select-none">
        {/* Subscriber Countdown / Count-up Style Odometer Ticker */}
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Hours Digits (if > 0) */}
            {hours > 0 && (
              <>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <OdometerDigit digit={h1} />
                  <OdometerDigit digit={h2} />
                </div>
                <div className="flex flex-col items-center justify-center gap-2 sm:gap-3 px-1 sm:px-2">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-ui-text-muted/60" />
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-ui-text-muted/60" />
                </div>
              </>
            )}

            {/* Minutes Digits */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <OdometerDigit digit={m1} />
              <OdometerDigit digit={m2} />
            </div>

            {/* Colon Separator */}
            <div className="flex flex-col items-center justify-center gap-2 sm:gap-3 px-1 sm:px-2">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-ui-text-muted/60" />
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-ui-text-muted/60" />
            </div>

            {/* Seconds Digits */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <OdometerDigit digit={s1} />
              <OdometerDigit digit={s2} />
            </div>
          </div>

          {/* Running State Pulse Tracker */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isRunning
                  ? "bg-ui-accent animate-ping"
                  : elapsedSeconds > 0
                  ? "bg-amber-500"
                  : "bg-ui-text-muted/40"
              }`}
            />
            <span className="text-xs font-semibold text-ui-text-muted tracking-wider uppercase">
              {isRunning ? "Tracking Active" : elapsedSeconds > 0 ? "Paused" : "Ready"}
            </span>
          </div>
        </div>

        {/* Action Controls Inside Stage */}
        <div className="flex items-center justify-center gap-3 relative z-10">
          {/* Main Start / Pause / Resume Button */}
          <button
            type="button"
            onClick={isRunning ? pause : start}
            className={`px-10 py-3.5 rounded-full font-bold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs active:scale-95 min-w-[170px] ${
              isRunning
                ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-surface-raised hover:border-ui-border-bold"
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
                <span>{elapsedSeconds > 0 ? "Resume" : "Start"}</span>
              </>
            )}
          </button>

          {/* Lap Button (when running) */}
          {isRunning && (
            <button
              type="button"
              onClick={lap}
              className="px-5 py-3.5 rounded-full font-semibold text-xs tracking-wide flex items-center justify-center gap-1.5 bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-surface-raised hover:border-ui-border-bold transition-all cursor-pointer shadow-2xs active:scale-95"
              title="Record lap"
            >
              <FaFlag size={11} className="text-ui-accent" />
              <span>Lap</span>
            </button>
          )}

          {/* Reset Button (when paused and elapsed > 0) */}
          {!isRunning && elapsedSeconds > 0 && (
            <button
              type="button"
              onClick={reset}
              className="px-5 py-3.5 rounded-full font-semibold text-xs tracking-wide flex items-center justify-center gap-1.5 bg-ui-surface border border-ui-border text-ui-text-muted hover:text-ui-text hover:bg-ui-surface-raised hover:border-ui-border-bold transition-all cursor-pointer shadow-2xs active:scale-95"
              title="Reset stopwatch"
            >
              <FaRedo size={11} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Options Row Below Stopwatch Stage: Attach Habit & Optional Finish Log */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 relative z-10">
        {/* Attach Time-Based Habit Button & Dropdown */}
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

          {/* Time-Based Habits Dropdown Menu */}
          {isAttachOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 top-full mt-2 z-50 w-80 max-h-72 overflow-y-auto rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-2.5 flex flex-col gap-1.5 backdrop-blur-md animate-fadeIn">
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
                      {/* Top Row: Icon + Name + Active indicator */}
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

                      {/* Bottom Row: Progress Capsule + Compact Target */}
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
                            {habit.value}
                          </span>
                          <span>
                            /{habit.target_value} {habit.unit_abbreviation || "m"}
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

        {/* Finish & Log to Attached Habit (when paused with > 60s tracked) */}
        {!isRunning && elapsedSeconds >= 60 && selectedHabitId && attachedHabit && (
          <button
            type="button"
            onClick={logAndReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 animate-fadeIn"
          >
            <FaCheck size={11} />
            <span>Finish &amp; Log {Math.floor(elapsedSeconds / 60)}m</span>
          </button>
        )}
      </div>

      {/* Laps Section (if laps recorded) */}
      {laps.length > 0 && (
        <div className="w-full max-w-md mx-auto p-3.5 rounded-2xl border border-ui-border bg-ui-surface flex flex-col gap-2 shadow-2xs animate-fadeIn">
          <div className="flex items-center justify-between text-[11px] font-bold text-ui-text-muted uppercase tracking-wider px-2 border-b border-ui-border/60 pb-1.5">
            <span>Lap #</span>
            <span>Split</span>
            <span>Overall</span>
          </div>

          <div className="flex flex-col gap-1 max-h-44 overflow-y-auto">
            {laps.map((lp, idx) => (
              <div
                key={lp.id}
                className="flex items-center justify-between text-xs px-2 py-1 rounded-lg hover:bg-ui-surface-raised font-mono transition-colors"
              >
                <span className="font-semibold text-ui-text">Lap {laps.length - idx}</span>
                <span className="text-ui-text-muted tabular-nums">+{formatLapTime(lp.lapTime)}</span>
                <span className="font-bold text-ui-text tabular-nums">{formatLapTime(lp.totalTime)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session Finished Celebration Banner (only shown upon logging) */}
      {lastCelebration && (
        <div className="w-full max-w-xl mx-auto p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-start justify-between gap-3 animate-fadeIn relative z-10 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
              <FaCheckCircle size={16} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Session Completed!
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

export default StopwatchStage;

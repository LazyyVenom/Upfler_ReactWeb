import React, { useEffect, useState, useRef, useMemo } from "react";
import { useTimerStore } from "../store/timerStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { ProgressCapsule } from "@/shared/components/Progress";
import { CardItem } from "@/shared/components/Card";
import { OdometerDigit } from "./OdometerDigit";
import {
  FaPlay,
  FaPause,
  FaPaperclip,
  FaCheck,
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
    selectedHabitId,
    lastCelebration,
    start,
    pause,
    tick,
    setCustomMinutes,
    selectHabit,
    dismissCelebration,
  } = useTimerStore();

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customInputValue, setCustomInputValue] = useState(String(durationMinutes));
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const attachRef = useRef<HTMLDivElement>(null);
  const customRef = useRef<HTMLDivElement>(null);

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

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (attachRef.current && !attachRef.current.contains(e.target as Node)) {
        setIsAttachOpen(false);
      }
      if (customRef.current && !customRef.current.contains(e.target as Node)) {
        setIsCustomOpen(false);
      }
    }
    if (isAttachOpen || isCustomOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isAttachOpen, isCustomOpen]);

  // Only time-based habits for the attach dropdown
  const timeBasedHabits = useMemo(() => {
    return sortHabitsByTimeDetection(userHabits).detected;
  }, [userHabits]);

  const attachedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const totalDurationSeconds = durationMinutes * 60;
  const isStarted = timeLeftSeconds < totalDurationSeconds;

  const totalSeconds = Math.max(0, timeLeftSeconds);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const m1 = Math.floor(minutes / 10);
  const m2 = minutes % 10;
  const s1 = Math.floor(seconds / 10);
  const s2 = seconds % 10;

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
    <div className="w-full flex flex-col items-center gap-4">
      {/* Focus Stage Main Card */}
      <div className="w-full flex flex-col items-center justify-center gap-8 py-14 sm:py-20 px-6 sm:px-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden select-none">
      {/* Subscriber Countdown Style Odometer Ticker */}
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 sm:gap-3">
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

        {/* Razor-Thin Linear Progress Track */}
        <div className="w-48 sm:w-64 h-1 rounded-full bg-ui-surface-overlay overflow-hidden">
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
              <span>{isBreak ? "Start Break" : isStarted ? "Resume" : "Start"}</span>
            </>
          )}
        </button>
      </div>
    </div>

    {/* Options Row Below Focus Stage: Time Presets (15, 25, 60, custom) + Attach Time-Based Habit */}
    <div className="flex flex-wrap items-center justify-center gap-2.5 relative z-10">
        {/* Time Selector Pill Bar */}
        <div ref={customRef} className="relative">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-ui-surface border border-ui-border text-xs shadow-2xs">
            {[15, 25, 60].map((mins) => {
              const isSelected = durationMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    setIsCustomOpen(false);
                    setCustomMinutes(mins);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer tabular-nums text-xs ${
                    isSelected
                      ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-xs font-bold"
                      : "text-ui-text-muted hover:text-ui-text"
                  } ${isRunning ? "opacity-40 cursor-not-allowed" : ""}`}
                >
                  {mins}m
                </button>
              );
            })}

            {/* Custom Button Trigger */}
            <button
              type="button"
              disabled={isRunning}
              onClick={() => {
                setCustomInputValue(String(durationMinutes));
                setIsCustomOpen(!isCustomOpen);
                setIsAttachOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer text-xs ${
                ![15, 25, 60].includes(durationMinutes)
                  ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-xs font-bold"
                  : isCustomOpen
                  ? "bg-ui-surface-raised text-ui-text border border-ui-border shadow-xs font-bold"
                  : "text-ui-text-muted hover:text-ui-text"
              } ${isRunning ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              {![15, 25, 60].includes(durationMinutes) ? `${durationMinutes}m` : "Custom"}
            </button>
          </div>

          {/* Custom Duration Popover */}
          {isCustomOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 top-full mt-2 z-50 w-72 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-3 flex flex-col gap-3 backdrop-blur-md animate-fadeIn">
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

              {/* Stepper & Number Input */}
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
                    max="360"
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
                      String(Math.min(360, (parseInt(prev, 10) || 25) + 5))
                    )
                  }
                  className="w-8 h-8 rounded-xl bg-ui-surface hover:bg-ui-hover border border-ui-border text-ui-text flex items-center justify-center font-bold text-base transition-colors cursor-pointer select-none"
                  title="+5 mins"
                >
                  +
                </button>
              </div>

              {/* Quick Preset Chips */}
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

              {/* Apply Button */}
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

export default FocusStage;

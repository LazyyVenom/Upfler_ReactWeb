import React, { useEffect } from "react";
import { useTimerStore } from "../store/timerStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import TimerRing from "./TimerRing";
import HabitLinkDropdown from "./HabitLinkDropdown";
import { ProgressCapsule } from "@/shared/components/Progress";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import {
  FaPlay,
  FaPause,
  FaRedo,
  FaForward,
  FaBell,
  FaBellSlash,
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
    soundEnabled,
    sessionsCompleted,
    lastCelebration,
    start,
    pause,
    reset,
    skip,
    tick,
    setMode,
    setCustomMinutes,
    selectHabit,
    toggleSound,
    dismissCelebration,
  } = useTimerStore();

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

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

  const selectedHabit = userHabits.find((h) => h.template_id === selectedHabitId);
  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const totalDurationSeconds = durationMinutes * 60;

  // Selected habit progress %
  const habitPct = selectedHabit && selectedHabit.target_value > 0
    ? Math.min(100, Math.round((selectedHabit.value / selectedHabit.target_value) * 100))
    : 0;

  return (
    <div className="w-full flex flex-col gap-6 p-6 sm:p-8 rounded-3xl border border-ui-border bg-ui-surface-raised shadow-xs relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div
        className={`absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none transition-all duration-1000 ${
          isRunning
            ? isBreak
              ? "bg-emerald-500/10 blur-3xl"
              : "bg-ui-accent/15 blur-3xl"
            : "bg-ui-surface-overlay/30 blur-2xl"
        }`}
      />

      {/* Top Header: Mode Selector & Sound Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
        {/* Mode Segmented Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-ui-surface border border-ui-border text-xs shadow-2xs">
          <button
            type="button"
            onClick={() => setMode("FOCUS")}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              mode === "FOCUS"
                ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            Focus Sprint
          </button>
          <button
            type="button"
            onClick={() => setMode("SHORT_BREAK")}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              mode === "SHORT_BREAK"
                ? "bg-ui-surface-raised text-emerald-500 border border-ui-border shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            Short Break (5m)
          </button>
          <button
            type="button"
            onClick={() => setMode("LONG_BREAK")}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              mode === "LONG_BREAK"
                ? "bg-ui-surface-raised text-emerald-500 border border-ui-border shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            Long Break (15m)
          </button>
        </div>

        {/* Right Badges & Chime Toggle */}
        <div className="flex items-center gap-2">
          {sessionsCompleted > 0 && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface text-xs font-semibold text-ui-text shadow-2xs tabular-nums">
              <span>⏱️</span>
              <span>{sessionsCompleted} {sessionsCompleted === 1 ? "Sprint" : "Sprints"} Done</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? "Mute audio chimes" : "Enable bell chimes"}
            className={`p-2 rounded-xl border border-ui-border transition-colors cursor-pointer text-xs shadow-2xs ${
              soundEnabled
                ? "bg-ui-surface text-ui-accent hover:border-ui-border-bold"
                : "bg-ui-surface text-ui-text-muted hover:text-ui-text"
            }`}
          >
            {soundEnabled ? <FaBell size={13} /> : <FaBellSlash size={13} />}
          </button>
        </div>
      </div>

      {/* Focus Duration Quick Chips (when in Focus mode and not running) */}
      {mode === "FOCUS" && (
        <div className="flex flex-wrap items-center justify-center gap-2 relative z-10">
          <span className="text-xs font-medium text-ui-text-muted mr-1">Sprint Presets:</span>
          {[
            { mins: 15, label: "15m Warmup" },
            { mins: 25, label: "25m Classic" },
            { mins: 45, label: "45m Deep Work" },
            { mins: 60, label: "60m Flow State" },
          ].map(({ mins, label }) => (
            <button
              key={mins}
              type="button"
              disabled={isRunning}
              onClick={() => setCustomMinutes(mins)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer tabular-nums ${
                durationMinutes === mins
                  ? "bg-ui-surface border-ui-accent text-ui-accent shadow-xs"
                  : "bg-ui-surface/60 border-ui-border text-ui-text-muted hover:border-ui-border-bold hover:text-ui-text"
              } ${isRunning ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Linked Habit Progress Capsule Bar */}
      <div className="w-full max-w-xl mx-auto rounded-2xl border border-ui-border bg-ui-surface p-3.5 flex flex-col gap-2 relative z-10 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-ui-text-muted uppercase tracking-wider">
            Connected Routine
          </span>
          {selectedHabit && (
            <div className="flex items-center gap-2">
              <StreakBadge streak={selectedHabit.streak} size="xs" suffix="d" />
              <span className="text-xs font-semibold text-ui-text tabular-nums">
                {selectedHabit.value}/{selectedHabit.target_value} {selectedHabit.unit_abbreviation || ""} ({habitPct}%)
              </span>
            </div>
          )}
        </div>

        <HabitLinkDropdown
          habits={userHabits}
          selectedHabitId={selectedHabitId}
          onSelectHabit={selectHabit}
        />

        {selectedHabit && (
          <div className="mt-1">
            <ProgressCapsule value={selectedHabit.value} max={selectedHabit.target_value} size="sm" />
          </div>
        )}
      </div>

      {/* Centerpiece Radial Ring */}
      <div className="flex items-center justify-center py-4 relative z-10">
        <TimerRing
          timeLeftSeconds={timeLeftSeconds}
          totalDurationSeconds={totalDurationSeconds}
          isRunning={isRunning}
          mode={mode}
          size={230}
          strokeWidth={10}
        />
      </div>

      {/* Controls Deck */}
      <div className="flex items-center justify-center gap-3 relative z-10">
        {/* Reset Button */}
        <button
          type="button"
          onClick={reset}
          title="Reset sprint timer"
          className="p-3.5 rounded-2xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text-muted hover:text-ui-text transition-all cursor-pointer shadow-2xs active:scale-95"
        >
          <FaRedo size={14} />
        </button>

        {/* Primary Play / Pause Button */}
        <button
          type="button"
          onClick={isRunning ? pause : start}
          className={`px-10 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-md active:scale-95 min-w-[190px] ${
            isRunning
              ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-hover hover:border-ui-border-bold"
              : isBreak
              ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20"
              : "bg-ui-accent text-ui-accent-contrast hover:opacity-90 shadow-ui-accent/20"
          }`}
        >
          {isRunning ? (
            <>
              <FaPause size={13} />
              <span>PAUSE</span>
            </>
          ) : (
            <>
              <FaPlay size={13} className="ml-0.5" />
              <span>{isBreak ? "START BREAK" : "START FOCUS"}</span>
            </>
          )}
        </button>

        {/* Skip / Next Button */}
        <button
          type="button"
          onClick={skip}
          title="Skip to next session"
          className="p-3.5 rounded-2xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text-muted hover:text-ui-text transition-all cursor-pointer shadow-2xs active:scale-95"
        >
          <FaForward size={14} />
        </button>
      </div>

      {/* Session Finished Celebration Banner */}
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

import React, { useEffect } from "react";
import { useTimerStore } from "../store/timerStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import TimerRing from "./TimerRing";
import HabitLinkDropdown from "./HabitLinkDropdown";
import {
  FaPlay,
  FaPause,
  FaRedo,
  FaForward,
  FaBell,
  FaBellSlash,
  FaFire,
  FaTimes,
  FaPaw,
} from "react-icons/fa";
import { IoChevronUp, IoChevronDown } from "react-icons/io5";

export const SidebarTimer: React.FC = () => {
  const {
    mode,
    durationMinutes,
    timeLeftSeconds,
    isRunning,
    selectedHabitId,
    soundEnabled,
    sessionsCompleted,
    isExpanded,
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
    toggleExpanded,
    dismissCelebration,
  } = useTimerStore();

  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  // Load habits if not already loaded
  useEffect(() => {
    if (!userHabits || userHabits.length === 0) {
      fetchUserHabit();
    }
  }, [userHabits, fetchUserHabit]);

  // Global interval ticker when timer is running
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      tick();
    }, 500);

    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const selectedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const isBreak = mode === "SHORT_BREAK" || mode === "LONG_BREAK";
  const totalDurationSeconds = durationMinutes * 60;

  // COMPACT MODE
  if (!isExpanded) {
    return (
      <div className="w-full rounded-xl border border-ui-border bg-ui-surface-raised p-2 shadow-2xs hover:border-ui-border-bold transition-all flex items-center justify-between gap-2 group">
        <button
          type="button"
          onClick={() => toggleExpanded(true)}
          className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer text-left"
          title="Click to expand Timer"
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
              isRunning
                ? isBreak
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 shadow-xs"
                  : "bg-ui-accent/10 border-ui-accent/30 text-ui-accent shadow-xs"
                : "bg-ui-surface border-ui-border text-ui-text-muted"
            }`}
          >
            <FaFire
              size={12}
              className={isRunning ? "animate-pulse" : ""}
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-mono text-xs font-black text-ui-text tabular-nums">
                {timeFormatted}
              </span>
              <span className="text-[10px] uppercase font-bold text-ui-text-muted">
                {mode === "FOCUS" ? "Focus" : "Break"}
              </span>
            </div>
            <span className="text-[10px] text-ui-text-muted truncate mt-0.5 max-w-[130px]">
              {selectedHabit ? selectedHabit.name : "Free Focus"}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={isRunning ? pause : start}
            title={isRunning ? "Pause Timer" : "Start Timer"}
            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs ${
              isRunning
                ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-hover"
                : "bg-ui-accent text-ui-accent-contrast hover:opacity-90 active:scale-95"
            }`}
          >
            {isRunning ? (
              <FaPause size={9} />
            ) : (
              <FaPlay size={8} className="ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleExpanded(true)}
            title="Expand Timer"
            className="w-6 h-6 rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-surface flex items-center justify-center transition-colors cursor-pointer"
          >
            <IoChevronUp size={12} />
          </button>
        </div>
      </div>
    );
  }

  // EXPANDED STUDIO MODE
  return (
    <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-3 shadow-sm flex flex-col gap-2.5 transition-all">
      <div className="flex items-center justify-between pb-1.5 border-b border-ui-border/60">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent">
            <FaFire size={10} />
          </div>
          <span className="text-xs font-bold text-ui-text-heading">Focus Timer</span>
          {sessionsCompleted > 0 && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-ui-surface border border-ui-border text-ui-text-muted tabular-nums">
              ⏱️ {sessionsCompleted}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? "Mute chimes" : "Enable chimes"}
            className={`p-1 rounded-md transition-colors cursor-pointer text-xs ${
              soundEnabled
                ? "text-ui-accent hover:bg-ui-surface"
                : "text-ui-text-muted hover:bg-ui-surface"
            }`}
          >
            {soundEnabled ? <FaBell size={11} /> : <FaBellSlash size={11} />}
          </button>

          <button
            type="button"
            onClick={() => toggleExpanded(false)}
            title="Collapse Timer"
            className="p-1 rounded-md text-ui-text-muted hover:text-ui-text hover:bg-ui-surface transition-colors cursor-pointer"
          >
            <IoChevronDown size={13} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-ui-surface border border-ui-border text-[11px]">
        <button
          type="button"
          onClick={() => setMode("FOCUS")}
          className={`py-1 rounded-lg font-semibold transition-all cursor-pointer text-center ${
            mode === "FOCUS"
              ? "bg-ui-surface-raised text-ui-accent border border-ui-border shadow-2xs"
              : "text-ui-text-muted hover:text-ui-text"
          }`}
        >
          Focus
        </button>
        <button
          type="button"
          onClick={() => setMode("SHORT_BREAK")}
          className={`py-1 rounded-lg font-semibold transition-all cursor-pointer text-center ${
            mode === "SHORT_BREAK"
              ? "bg-ui-surface-raised text-emerald-500 border border-ui-border shadow-2xs"
              : "text-ui-text-muted hover:text-ui-text"
          }`}
        >
          Short 5m
        </button>
        <button
          type="button"
          onClick={() => setMode("LONG_BREAK")}
          className={`py-1 rounded-lg font-semibold transition-all cursor-pointer text-center ${
            mode === "LONG_BREAK"
              ? "bg-ui-surface-raised text-emerald-500 border border-ui-border shadow-2xs"
              : "text-ui-text-muted hover:text-ui-text"
          }`}
        >
          Long 15m
        </button>
      </div>

      {mode === "FOCUS" && !isRunning && (
        <div className="flex items-center justify-between gap-1">
          {[15, 25, 45, 60].map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setCustomMinutes(mins)}
              className={`flex-1 py-0.5 rounded-md text-[10px] font-semibold border transition-all cursor-pointer tabular-nums ${
                durationMinutes === mins
                  ? "bg-ui-surface border-ui-accent text-ui-accent shadow-2xs"
                  : "bg-ui-surface/60 border-ui-border text-ui-text-muted hover:border-ui-border-bold hover:text-ui-text"
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>
      )}

      <HabitLinkDropdown
        habits={userHabits}
        selectedHabitId={selectedHabitId}
        onSelectHabit={selectHabit}
      />

      <div className="flex items-center justify-center py-1">
        <TimerRing
          timeLeftSeconds={timeLeftSeconds}
          totalDurationSeconds={totalDurationSeconds}
          isRunning={isRunning}
          mode={mode}
          size={115}
          strokeWidth={6.5}
        />
      </div>

      <div className="flex items-center gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={reset}
          title="Reset timer"
          className="p-2 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <FaRedo size={11} />
        </button>

        <button
          type="button"
          onClick={isRunning ? pause : start}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-98 ${
            isRunning
              ? "bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-hover"
              : isBreak
              ? "bg-emerald-500 text-white hover:bg-emerald-600"
              : "bg-ui-accent text-ui-accent-contrast hover:opacity-90"
          }`}
        >
          {isRunning ? (
            <>
              <FaPause size={10} />
              <span>Pause</span>
            </>
          ) : (
            <>
              <FaPlay size={10} className="ml-0.5" />
              <span>{isBreak ? "Start Break" : "Start Focus"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={skip}
          title="Skip session"
          className="p-2 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <FaForward size={11} />
        </button>
      </div>

      {lastCelebration && (
        <div className="mt-1 p-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-start justify-between gap-1.5 animate-fadeIn">
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-emerald-500">
              🎉 Focus Session Complete!
            </span>
            <span className="text-[11px] text-ui-text truncate">
              {lastCelebration.formattedAmount} logged to {lastCelebration.habitName}
            </span>
            <div className="flex items-center gap-1 mt-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              <FaPaw size={9} />
              <span>+{lastCelebration.petXp} Pet XP &middot; +{lastCelebration.petTreats} Treats</span>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissCelebration}
            className="text-ui-text-muted hover:text-ui-text p-0.5 cursor-pointer shrink-0"
          >
            <FaTimes size={10} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SidebarTimer;

import React, { useEffect, useState } from "react";
import { SegmentedToggle, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { FaClock, FaStopwatch } from "react-icons/fa";
import { useTimerStore } from "../store/timerStore";
import { useFocusSessionsStore } from "../store/focusSessionsStore";
import FocusStage from "./FocusStage";
import StopwatchStage from "./StopwatchStage";

type TimerTab = "timer" | "stopwatch";

const TIMER_OPTIONS: SegmentedToggleOption<TimerTab>[] = [
  { key: "timer", label: "Timer", icon: <FaClock size={11} /> },
  { key: "stopwatch", label: "Stopwatch", icon: <FaStopwatch size={11} /> },
];

export const TimerMainSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TimerTab>("timer");
  const sessionsCompleted = useTimerStore((s) => s.sessionsCompleted);
  const fetchSettings = useFocusSessionsStore((s) => s.fetchSettings);
  const fetchTodayStats = useFocusSessionsStore((s) => s.fetchTodayStats);

  useEffect(() => {
    void fetchSettings();
    void fetchTodayStats();
  }, [fetchSettings, fetchTodayStats]);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Top Mode Switcher: Timer vs Stopwatch (SegmentedToggle like Habit page) */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-ui-border">
        <SegmentedToggle<TimerTab>
          options={TIMER_OPTIONS}
          activeKey={activeTab}
          onChange={setActiveTab}
        />

        <span className="text-xs text-ui-text-muted">
          {sessionsCompleted > 0
            ? `${sessionsCompleted} ${sessionsCompleted === 1 ? "Session" : "Sessions"} Completed`
            : "Focus & Flow"}
        </span>
      </div>

      {activeTab === "timer" ? <FocusStage /> : <StopwatchStage />}
    </div>
  );
};

export default TimerMainSection;

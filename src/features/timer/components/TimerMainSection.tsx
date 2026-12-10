import React, { useEffect, useState } from "react";
import { SegmentedToggle, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { FaClock, FaStopwatch } from "react-icons/fa";
import { useFocusSessionsStore } from "../store/focusSessionsStore";
import FocusStage from "./FocusStage";
import StopwatchStage from "./StopwatchStage";
import { profileDateKey, useProfileTimeZone } from "@/features/profile/utils/profileDate";
import { countLabel } from "@/shared/utils/plural";

type TimerTab = "timer" | "stopwatch";

const TIMER_OPTIONS: SegmentedToggleOption<TimerTab>[] = [
  { key: "timer", label: "Timer", icon: <FaClock size={11} /> },
  { key: "stopwatch", label: "Stopwatch", icon: <FaStopwatch size={11} /> },
];

export const TimerMainSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TimerTab>("timer");
  const fetchSettings = useFocusSessionsStore((s) => s.fetchSettings);
  const timeZone = useProfileTimeZone();
  const sessionsToday = useFocusSessionsStore(
    (s) => s.stats?.by_day.find((d) => d.date === profileDateKey(new Date(), timeZone))?.sessions ?? 0,
  );

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-ui-border">
        <SegmentedToggle<TimerTab>
          options={TIMER_OPTIONS}
          activeKey={activeTab}
          onChange={setActiveTab}
        />

        <span className="text-xs text-ui-text-muted">
          {sessionsToday > 0
            ? `${countLabel(sessionsToday, "Session")} Today`
            : "Focus & Flow"}
        </span>
      </div>

      {activeTab === "timer" ? <FocusStage /> : <StopwatchStage />}
    </div>
  );
};

export default TimerMainSection;

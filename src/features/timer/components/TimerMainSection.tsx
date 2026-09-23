import React, { useState } from "react";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import FocusStage from "./FocusStage";
import StopwatchStage from "./StopwatchStage";

type TimerTab = "timer" | "stopwatch";

const TIMER_TABS: TabItem<TimerTab>[] = [
  { key: "timer", label: "Timer" },
  { key: "stopwatch", label: "Stopwatch" },
];

export const TimerMainSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TimerTab>("timer");

  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader title="Timer" />
      <UnderlineTabs<TimerTab>
        tabs={TIMER_TABS}
        activeKey={activeTab}
        onChange={setActiveTab}
      />
      {activeTab === "timer" ? <FocusStage /> : <StopwatchStage />}
    </div>
  );
};

export default TimerMainSection;

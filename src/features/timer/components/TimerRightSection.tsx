import React from "react";
import TimerHistoryWidget from "./TimerHistoryWidget";
import FocusStatsWidget from "./FocusStatsWidget";

export const TimerRightSection: React.FC = () => {
  return (
    <div className="w-full flex flex-col gap-4">
      <FocusStatsWidget />
      <TimerHistoryWidget />
    </div>
  );
};

export default TimerRightSection;

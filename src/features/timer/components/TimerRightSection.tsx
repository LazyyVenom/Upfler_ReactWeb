import React from "react";
import DetectedHabitsWidget from "./DetectedHabitsWidget";

export const TimerRightSection: React.FC = () => {
  return (
    <div className="w-full flex flex-col gap-4">
      <DetectedHabitsWidget />
    </div>
  );
};

export default TimerRightSection;

import React from "react";
import DetectedHabitsWidget from "./DetectedHabitsWidget";
import FocusProtocolWidget from "./FocusProtocolWidget";

export const TimerRightSection: React.FC = () => {
  return (
    <div className="w-full flex flex-col gap-4">
      <DetectedHabitsWidget />
      <FocusProtocolWidget />
    </div>
  );
};

export default TimerRightSection;

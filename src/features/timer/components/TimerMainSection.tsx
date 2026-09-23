import React from "react";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import FocusStage from "./FocusStage";

export const TimerMainSection: React.FC = () => {
  return (
    <div className="w-full flex flex-col gap-5">
      <PageHeader title="Timer" />
      <FocusStage />
    </div>
  );
};

export default TimerMainSection;

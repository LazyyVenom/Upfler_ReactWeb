import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import TimerMainSection from "@/features/timer/components/TimerMainSection";
import TimerRightSection from "@/features/timer/components/TimerRightSection";

function TimerPage() {
  return (
    <>
      <title>Timer &middot; UpFler</title>
      <DashboardBase
        main={<TimerMainSection />}
        right={<TimerRightSection />}
      />
    </>
  );
}

export default TimerPage;

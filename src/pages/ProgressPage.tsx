import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import HabitsAnalyticsSection from "@/features/habits/components/HabitsAnalyticsSection";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import ProgressBarsWidget from "@/features/analytics/components/ProgressBarsWidget";
import XpSummaryWidget from "@/features/analytics/components/XpSummaryWidget";

function ProgressMainSection() {
  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader
        title="Progress"
      />
      <HabitsAnalyticsSection />
    </div>
  );
}

function ProgressRightSection() {
  return (
    <div className="flex flex-col gap-4 w-full">
      <ProgressBarsWidget />
      <XpSummaryWidget />
    </div>
  );
}

function ProgressPage() {
  return (
    <>
      <title>Progress & Analytics &middot; UpFler</title>
      <DashboardBase
        main={<ProgressMainSection />}
        right={<ProgressRightSection />}
      />
    </>
  );
}

export default ProgressPage;

import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import MultiHabitAnalyticsSection from "@/features/analytics/components/MultiHabitAnalyticsSection";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import ProgressBarsWidget from "@/features/analytics/components/ProgressBarsWidget";
import XpSummaryWidget from "@/features/analytics/components/XpSummaryWidget";
import RecentRewardsWidget from "@/features/gamification/components/RecentRewardsWidget";

function ProgressMainSection() {
  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader
        title="Progress"
      />
      <MultiHabitAnalyticsSection />
    </div>
  );
}

function ProgressRightSection() {
  return (
    <div className="flex flex-col gap-4 w-full">
      <ProgressBarsWidget />
      <XpSummaryWidget />
      <RecentRewardsWidget />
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

import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import MultiHabitAnalyticsSection from "@/features/analytics/components/MultiHabitAnalyticsSection";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import ProgressBarsWidget from "@/features/analytics/components/ProgressBarsWidget";
import XpSummaryWidget from "@/features/analytics/components/XpSummaryWidget";
import YourGoals from "@/features/goals/components/YourGoals";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { DESKTOP_QUERY } from "@/shared/utils/breakpoints";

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
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  return (
    <div className="flex flex-col gap-4 w-full">
      <ProgressBarsWidget />
      {!isDesktop && <YourGoals />}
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

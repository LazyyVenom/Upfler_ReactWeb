import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import HabitTemplateRightSection from "@/features/habits/components/HabitsRightSection";
import HabitTemplateMainSectionChild from "@/features/habits/components/HabitsMainSection";

function HabitTemplatePage() {
  return (
    <>
      <title>Your Habits &middot; UpFler</title>
      <DashboardBase
        fillViewport
        main={<HabitTemplateMainSectionChild />}
        right={<HabitTemplateRightSection />}
      />
    </>
  );
}

export default HabitTemplatePage;

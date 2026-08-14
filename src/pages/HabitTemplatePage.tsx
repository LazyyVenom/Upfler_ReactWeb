import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import HabitTemplateRightSection from "@/features/habits/components/HabitsRightSection";
import HabitTemplateMainSectionChild from "@/features/habits/components/HabitsMainSection";

function HabitTemplateMainSection() {
  return (
    <>
      <div className="w-full flex justify-center py-6">
        <div className="flex flex-col w-[95%] rounded-2xl border border-ui-border bg-ui-surface-raised p-6 transition-colors duration-200">
          <div className="text-2xl font-bold pb-4 text-ui-text">
            Your Habits
          </div>
          <HabitTemplateMainSectionChild />
        </div>
      </div>
    </>
  );
}

function HabitTemplatePage() {
  return (
    <DashboardBase
      main={<HabitTemplateMainSection />}
      right={<HabitTemplateRightSection />}
    />
  );
}

export default HabitTemplatePage;

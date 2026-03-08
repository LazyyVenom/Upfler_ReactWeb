import DashboardBase from "../layout/DashboardBase";
import HabitTemplateRightSection from "../components/Dashboard/Habits/RightSection";
import HabitTemplateMainSectionChild from "../components/Dashboard/Habits/MainSection";
import HabitActivitySection from "../components/Dashboard/Habits/HabitActivitySection";

// ── Page sections ─────────────────────────────────────────────────────────────
function HabitTemplateMainSection() {
  return (
    <>
      <div className="w-full flex justify-center py-6">
        <div className="flex flex-col w-[95%] rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-6 transition-colors duration-200">
          <div className="text-2xl font-bold pb-4 text-zinc-800 dark:text-zinc-100">
            Your Habits
          </div>
          <HabitTemplateMainSectionChild />
        </div>
      </div>
      <HabitActivitySection />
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

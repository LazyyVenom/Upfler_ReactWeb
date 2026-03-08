import DashboardBase from "../layout/DashboardBase";
import HabitTemplateRightSection from "../components/Dashboard/Habits/RightSection";
import HabitTemplateMainSectionChild from "../components/Dashboard/Habits/MainSection";
import Heatmap from "../components/VisualAnalysis/Heatmap";

function generateSampleData(): Record<string, number> {
  const data: Record<string, number> = {};
  const end = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const ymd = d.toISOString().split("T")[0];
    data[ymd] = Math.random() < 0.6 ? Math.floor(Math.random() * 10) : 0;
  }
  return data;
}

const sampleStats = {
  habit_id: "sample",
  start_date: (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split("T")[0];
  })(),
  end_date: new Date().toISOString().split("T")[0],
  data: generateSampleData(),
  total_count: 0,
  streak: 0,
};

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
      <div className="flex justify-center pb-6">
        <div className="flex flex-col w-[95%] rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-6 transition-colors duration-200">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
            Activity
          </h3>
          <Heatmap stats={sampleStats} />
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

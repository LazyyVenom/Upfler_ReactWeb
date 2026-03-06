import DashboardBase from "../layout/DashboardBase";
import HabitTemplateRightSection from "../components/Dashboard/Habits/RightSection";
import MainSectionWrapper from "../components/Dashboard/common/MainSectionWrapper";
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

function HabitTemplatePage() {
  return (
    <DashboardBase
      main={
        <MainSectionWrapper
          heading="Your Habits"
          children={
            <div className="flex flex-col gap-6">
              <HabitTemplateMainSectionChild />
              <div className="border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 bg-white dark:bg-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  Activity
                </h3>
                <Heatmap stats={sampleStats} />
              </div>
            </div>
          }
        />
      }
      right={<HabitTemplateRightSection />}
    />
  );
}

export default HabitTemplatePage;

import DashboardBase from "../layout/DashboardBase";
import HabitTemplateRightSection from "../components/Dashboard/Habits/RightSection";
import MainSectionWrapper from "../components/Dashboard/common/MainSectionWrapper";
import HabitTemplateMainSectionChild from "../components/Dashboard/Habits/MainSection";


function HabitTemplatePage() {
  return (
    <DashboardBase
      main={
        <MainSectionWrapper
          heading="Your Habits"
          children={<HabitTemplateMainSectionChild />}
        />
      }
      right={<HabitTemplateRightSection />}
    />
  );
}

export default HabitTemplatePage;

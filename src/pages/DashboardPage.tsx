import UserFeed from "@/features/social/components/UserFeed";
import AddPost from "@/features/social/components/AddPost";
import PeopleWithYourInterests from "@/features/social/components/PeopleWithYourInterests";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import TodaysProgress from "@/features/habits/components/TodaysProgress";
import FirstHabitCard from "@/features/habits/components/FirstHabitCard";
import YourGoals from "@/features/goals/components/YourGoals";
import YourTodaysTask from "@/features/tasks/components/YourTodaysTask";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { DESKTOP_QUERY } from "@/shared/utils/breakpoints";

function DashboardMainSection() {
  return (
    <>
      <AddPost />
      <FirstHabitCard />
      <UserFeed />
    </>
  );
}

function DashboardRightSection() {
  return (
    <>
      <TodaysProgress />
      <YourGoals />
      <YourTodaysTask />
      <PeopleWithYourInterests />
    </>
  );
}

function DashboardPage() {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  return (
    <>
      <title>Home &middot; UpFler</title>
      <DashboardBase
        main={<DashboardMainSection />}
        right={isDesktop ? <DashboardRightSection /> : undefined}
      />
    </>
  );
}

export default DashboardPage;

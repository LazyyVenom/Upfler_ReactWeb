import UserFeed from "@/features/social/components/UserFeed";
import AddPost from "@/features/social/components/AddPost";
import PeopleWithYourInterests from "@/features/social/components/PeopleWithYourInterests";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import TodaysProgress from "@/features/habits/components/TodaysProgress";
import YourGoals from "@/features/goals/components/YourGoals";
import YourTodaysTask from "@/features/tasks/components/YourTodaysTask";

function DashboardMainSection() {
  return (
    <>
      <AddPost />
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
  return (
    <>
      <title>Home &middot; UpFler</title>
      <DashboardBase
        fillViewport
        main={<DashboardMainSection />}
        right={<DashboardRightSection />}
      />
    </>
  );
}

export default DashboardPage;

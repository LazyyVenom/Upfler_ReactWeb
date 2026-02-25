import UserFeed from "../components/Dashboard/DashboardHome/UserFeed";
import AddPost from "../components/Dashboard/DashboardHome/AddPost";
import PeopleWithYourInterests from "../components/Dashboard/DashboardHome/PeopleWithYourInterests";
import DashboardBase from "../layout/DashboardBase";
import TodaysProgress from "../components/Dashboard/DashboardHome/TodaysProgress";
import YourGoals from "../components/Dashboard/DashboardHome/YourGoals";
import YourTodaysTask from "../components/Dashboard/DashboardHome/YourTodaysTask";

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
    <DashboardBase
      main={<DashboardMainSection />}
      right={<DashboardRightSection />}
    />
  );
}

export default DashboardPage;

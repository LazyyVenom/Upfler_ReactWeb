import UserFeed from "../components/Dashboard/UserFeed";
import AddPost from "../components/Dashboard/AddPost";
import TodaysProgress from "../components/Dashboard/TodaysProgress";
import YourGoals from "../components/Dashboard/YourGoals";
import YourTodaysTask from "../components/Dashboard/YourTodaysTask";
import PeopleWithYourInterests from "../components/Dashboard/PeopleWithYourInterests";
import DashboardBase from "../layout/DashboardBase";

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

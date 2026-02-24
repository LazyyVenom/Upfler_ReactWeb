import DashboardLayout from "../layout/DashboardLayout";
import UserFeed from "../components/Dashboard/UserFeed";
import AddPost from "../components/Dashboard/AddPost";
import TodaysProgress from "../components/Dashboard/TodaysProgress";
import YourGoals from "../components/Dashboard/YourGoals";
import YourTodaysTask from "../components/Dashboard/YourTodaysTask";
import PeopleWithYourInterests from "../components/Dashboard/PeopleWithYourInterests";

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

function Dashboard() {
  return (
    <DashboardLayout
      main={<DashboardMainSection />}
      right={<DashboardRightSection />}
    />
  );
}

export default Dashboard;

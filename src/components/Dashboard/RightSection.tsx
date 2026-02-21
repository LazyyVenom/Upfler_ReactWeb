import PeopleWithYourInterests from "./PeopleWithYourInterests";
import TodaysProgress from "./TodaysProgress";
import YourGoals from "./YourGoals";
import YourTodaysTask from "./YourTodaysTask";

function RightSection() {
  return (
    <div className="border border-white h-full">
      <TodaysProgress />
      <YourGoals />
      <YourTodaysTask />
      <PeopleWithYourInterests />
    </div>
  );
}

export default RightSection;

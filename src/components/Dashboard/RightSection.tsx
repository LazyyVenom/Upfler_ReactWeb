import PeopleWithYourInterests from "./PeopleWithYourInterests";
import TodaysProgress from "./TodaysProgress";
import YourGoals from "./YourGoals";
import YourTodaysTask from "./YourTodaysTask";

function RightSection() {
  return (
    <div className="h-full rounded-2xl p-4 flex flex-col gap-2 shadow-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
      <TodaysProgress />
      <YourGoals />
      <YourTodaysTask />
      <PeopleWithYourInterests />
    </div>
  );
}

export default RightSection;

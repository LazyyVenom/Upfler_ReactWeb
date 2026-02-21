function TodaysProgress() {
  return <div>IMAGINE TODAYS PROGRESS HERE</div>;
}

function YourGoals() {
  return <div>IMAGINE YOUR GOALS HERE</div>;
}

function PeopleWithYourInterests() {
  return <div>IMAGINE YOUR PEOPLE WITH YOUR INTERESTS HERE</div>;
}

function YourTodaysTask() {
  return <div>IMAGINE YOUR DAILY TASKS HERE</div>;
}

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

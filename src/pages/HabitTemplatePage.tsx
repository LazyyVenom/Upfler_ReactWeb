import DashboardLayout from "../layout/DashboardLayout";

function HabitTemplateMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Habit Template
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Here you can view and use habit templates to kickstart your routine.
      </p>
      {/* Add template list or actions here */}
    </div>
  );
}

function HabitTemplateRightSection() {
  return null;
}

function HabitTemplatePage() {
  return (
    <DashboardLayout
      main={<HabitTemplateMainSection />}
      right={<HabitTemplateRightSection />}
    />
  );
}

export default HabitTemplatePage;

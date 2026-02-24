import DashboardLayout from "../layout/DashboardLayout";

function TasksMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Tasks
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Manage your tasks efficiently.
      </p>
    </div>
  );
}

function TasksRightSection() {
  return null;
}

function TasksPage() {
  return (
    <DashboardLayout
      main={<TasksMainSection />}
      right={<TasksRightSection />}
    />
  );
}

export default TasksPage;

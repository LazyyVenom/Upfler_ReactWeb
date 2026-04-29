import DashboardBase from "../layout/DashboardBase";

function TasksMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Tasks
      </h1>
      <p className="text-ui-text-secondary mb-2">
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
    <DashboardBase
      main={<TasksMainSection />}
      right={<TasksRightSection />}
    />
  );
}

export default TasksPage;

import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { TasksMainSection } from "@/features/tasks/components/TasksMainSection";
import { TasksRightSection } from "@/features/tasks/components/TasksRightSection";

function TasksPage() {
  return (
    <>
      <title>Tasks &middot; UpFler</title>
      <DashboardBase
        fillViewport
        main={<TasksMainSection />}
        right={<TasksRightSection />}
      />
    </>
  );
}

export default TasksPage;

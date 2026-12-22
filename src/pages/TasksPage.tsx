import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { TasksMainSection } from "@/features/tasks/components/TasksMainSection";
import TaskJarWidget from "@/features/tasks/components/TaskJarWidget";

function TasksPage() {
  return (
    <>
      <title>Tasks &middot; UpFler</title>
      <DashboardBase
        main={<TasksMainSection />}
        right={<TaskJarWidget />}
      />
    </>
  );
}

export default TasksPage;

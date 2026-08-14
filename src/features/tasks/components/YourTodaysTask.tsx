import React, { useEffect } from "react";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import TaskList from "@/features/tasks/components/TaskList";

const YourTodaysTaskChild: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);
  const loading = useTasksStore((s) => s.loading);
  const error = useTasksStore((s) => s.error);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);

  const today = new Date();
  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const endOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    23,
    59,
    59,
    999,
  );

  const todaysTasks = tasks.filter((task) => {
    const created = new Date(task.created_at);
    return created >= startOfDay && created <= endOfDay;
  });

  useEffect(() => {
    fetchTasks({});
  }, [fetchTasks]);

  const handleCheck = (taskId: string, checked: boolean) => {
    if (!checked) {
      completeTask(taskId);
    } else {
      uncompleteTask(taskId);
    }
  };

  return (
    <>
      {loading && <div className="text-xs text-ui-text-faded">Loading...</div>}
      {error && <div className="text-xs text-ui-danger">{error}</div>}
      <TaskList
        tasks={todaysTasks}
        onToggle={(id, completed) => handleCheck(id, completed)}
        emptyText={loading ? "" : "No tasks for today!"}
      />
    </>
  );
};

function YourTodaysTask() {
  return (
    <RightSideWrapper
      children={<YourTodaysTaskChild />}
      heading="Today's Tasks"
    />
  );
}

export default YourTodaysTask;

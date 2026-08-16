import React, { useEffect, useState } from "react";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import TaskList from "@/features/tasks/components/TaskList";
import { PublishingType } from "@/shared/types/publishing_types";
import { FaPlus, FaTasks } from "react-icons/fa";

const YourTodaysTaskChild: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);
  const loading = useTasksStore((s) => s.loading);
  const error = useTasksStore((s) => s.error);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);
  const createTask = useTasksStore((s) => s.createTask);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await createTask({
        title: newTaskTitle.trim(),
        publishing_type: PublishingType.PRIVATE,
      });
      setNewTaskTitle("");
    } catch {
      // Handled in store
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-2.5">
      {loading && tasks.length === 0 && (
        <div className="text-xs text-ui-text-faded py-1">Loading tasks...</div>
      )}
      {error && <div className="text-xs text-ui-danger">{error}</div>}

      {todaysTasks.length > 0 ? (
        <TaskList
          tasks={todaysTasks}
          onToggle={(id, completed) => handleCheck(id, completed)}
          emptyText=""
        />
      ) : (
        !loading && (
          <div className="flex flex-col items-center justify-center p-3.5 text-center gap-2 rounded-xl border border-ui-border bg-ui-surface">
            <div className="w-8 h-8 rounded-xl bg-ui-surface-raised border border-ui-border flex items-center justify-center text-ui-text-muted">
              <FaTasks className="text-xs text-ui-accent" />
            </div>
            <span className="text-xs text-ui-text-muted">
              No tasks scheduled for today.
            </span>
          </div>
        )
      )}

      {/* Inline Quick Add Task */}
      <form onSubmit={handleQuickAdd} className="flex items-center gap-1.5 pt-1">
        <input
          type="text"
          placeholder="+ Add a quick task..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs bg-ui-surface border border-ui-border rounded-lg text-ui-text placeholder:text-ui-text-muted focus:outline-hidden focus:border-ui-accent transition-colors"
        />
        {newTaskTitle.trim() && (
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-2.5 py-1.5 rounded-lg bg-ui-bold text-ui-text-inverse text-xs font-semibold hover:opacity-90 transition-all shrink-0 cursor-pointer"
          >
            <FaPlus className="text-2xs" />
          </button>
        )}
      </form>
    </div>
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

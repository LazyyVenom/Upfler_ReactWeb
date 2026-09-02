import React, { useEffect, useState } from "react";
import { useTasksStore } from "../store/tasksStore";
import { TaskItem } from "./TaskItem";
import { CreateTaskModal } from "./CreateTaskModal";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import { FaPlus, FaTasks, FaCheckCircle } from "react-icons/fa";

type TaskFilterType = "ALL" | "TODAY" | "PENDING" | "COMPLETED";

const TABS: { label: string; key: TaskFilterType }[] = [
  { label: "All", key: "ALL" },
  { label: "Today", key: "TODAY" },
  { label: "Pending", key: "PENDING" },
  { label: "Completed", key: "COMPLETED" },
];

export const TasksMainSection: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);
  const loading = useTasksStore((s) => s.loading);
  const error = useTasksStore((s) => s.error);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const createTask = useTasksStore((s) => s.createTask);

  const [activeTab, setActiveTab] = useState<TaskFilterType>("ALL");
  const [quickTitle, setQuickTitle] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQuickAdding, setIsQuickAdding] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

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

  const isTodayTask = (created_at: string) => {
    const created = new Date(created_at);
    return created >= startOfDay && created <= endOfDay;
  };

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "TODAY") return isTodayTask(task.created_at);
    if (activeTab === "PENDING") return !task.completed;
    if (activeTab === "COMPLETED") return Boolean(task.completed);
    return true;
  });

  const countFor = (type: TaskFilterType) => {
    if (type === "ALL") return tasks.length;
    if (type === "TODAY") return tasks.filter((t) => isTodayTask(t.created_at)).length;
    if (type === "PENDING") return tasks.filter((t) => !t.completed).length;
    if (type === "COMPLETED") return tasks.filter((t) => Boolean(t.completed)).length;
    return 0;
  };

  const tabsWithCounts: TabItem<TaskFilterType>[] = TABS.map((t) => ({
    key: t.key,
    label: t.label,
    count: countFor(t.key),
  }));

  const handleToggle = (id: string, isCompleted: boolean) => {
    if (isCompleted) {
      uncompleteTask(id);
    } else {
      completeTask(id);
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || isQuickAdding) return;

    try {
      setIsQuickAdding(true);
      await createTask({
        title: quickTitle.trim(),
        publishing_type: PublishingType.PRIVATE,
      });
      setQuickTitle("");
    } finally {
      setIsQuickAdding(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 pb-6">
      {/* Quick Add Bar on Top */}
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-3 flex items-center gap-3 shadow-2xs">
        <form onSubmit={handleQuickAdd} className="flex items-center gap-2 flex-1 w-full">
          <input
            type="text"
            placeholder="Add a new task..."
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-ui-surface border border-ui-border text-sm text-ui-text placeholder:text-ui-text-muted focus:outline-hidden focus:border-ui-accent transition-colors"
          />
          {quickTitle.trim() && (
            <button
              type="submit"
              disabled={isQuickAdding}
              className="px-3.5 py-2.5 rounded-xl bg-ui-bold text-ui-text-inverse text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
            >
              Add
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-sm font-semibold text-ui-text transition-all cursor-pointer shrink-0"
        >
          <FaPlus size={11} className="text-ui-accent" />
          <span>Options</span>
        </button>
      </div>

      {/* Filter Tabs below the Add Task component */}
      <UnderlineTabs<TaskFilterType>
        tabs={tabsWithCounts}
        activeKey={activeTab}
        onChange={setActiveTab}
      />

      {/* Loading & Error States */}
      {loading && tasks.length === 0 && (
        <div className="text-center py-6 text-sm text-ui-text-muted">
          Loading tasks...
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-ui-danger/10 border border-ui-danger/30 text-sm text-ui-danger">
          {error}
        </div>
      )}

      {/* Tasks List */}
      {!loading && filteredTasks.length > 0 ? (
        <div className="flex flex-col gap-2">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onDelete={deleteTask}
            />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
              {activeTab === "COMPLETED" ? (
                <FaCheckCircle className="text-ui-success" />
              ) : (
                <FaTasks className="text-ui-accent" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-medium text-ui-text-heading">
                {activeTab === "COMPLETED"
                  ? "No completed tasks yet"
                  : activeTab === "TODAY"
                    ? "No tasks scheduled for today"
                    : "No tasks found"}
              </h3>
              <p className="text-xs text-ui-text-muted max-w-sm">
                {activeTab === "COMPLETED"
                  ? "Check off tasks as you finish them to build momentum!"
                  : "Add tasks to organize your workflow and track your daily execution."}
              </p>
            </div>
          </div>
        )
      )}

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default TasksMainSection;

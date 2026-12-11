import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useTasksStore } from "../store/tasksStore";
import { TaskItem } from "./TaskItem";
import { CreateTaskModal } from "./CreateTaskModal";
import { dueDayOffset, isTodayTask } from "../utils/taskDateHelper";
import { useProfileTimeZone } from "@/features/profile/utils/profileDate";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import {
  FaPlus,
  FaTasks,
  FaCheckCircle,
  FaCalendarAlt,
  FaLock,
  FaGlobeAmericas,
  FaTimes,
  FaSun,
} from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";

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
  const loadFailure = useTasksStore((s) => s.loadFailure);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const ensureTasks = useTasksStore((s) => s.ensureTasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const createTask = useTasksStore((s) => s.createTask);

  const [activeTab, setActiveTab] = useState<TaskFilterType>("ALL");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickDueDate, setQuickDueDate] = useState<string | null>(null);
  const [quickPublishing, setQuickPublishing] = useState<PublishingType>(
    PublishingType.PRIVATE
  );
  const [isDueDropdownOpen, setIsDueDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQuickAdding, setIsQuickAdding] = useState(false);

  const dueDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void ensureTasks();
  }, [ensureTasks]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dueDropdownRef.current &&
        !dueDropdownRef.current.contains(e.target as Node)
      ) {
        setIsDueDropdownOpen(false);
      }
    }
    if (isDueDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isDueDropdownOpen]);

  const timeZone = useProfileTimeZone();

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "TODAY") return isTodayTask(task, timeZone);
    if (activeTab === "PENDING") return !task.completed;
    if (activeTab === "COMPLETED") return Boolean(task.completed);
    return true;
  });

  const countFor = (type: TaskFilterType) => {
    if (type === "ALL") return tasks.length;
    if (type === "TODAY")
      return tasks.filter((t) => isTodayTask(t, timeZone)).length;
    if (type === "PENDING") return tasks.filter((t) => !t.completed).length;
    if (type === "COMPLETED") return tasks.filter((t) => Boolean(t.completed)).length;
    return 0;
  };

  const tabsWithCounts: TabItem<TaskFilterType>[] = TABS.map((t) => ({
    key: t.key,
    label: t.label,
    count: countFor(t.key),
  }));

  const handleToggle = useCallback(
    (id: string, isCompleted: boolean) => {
      if (isCompleted) {
        uncompleteTask(id);
      } else {
        completeTask(id);
      }
    },
    [completeTask, uncompleteTask],
  );

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || isQuickAdding) return;

    try {
      setIsQuickAdding(true);
      await createTask({
        title: quickTitle.trim(),
        end_time: quickDueDate || undefined,
        publishing_type: quickPublishing,
      });
      setQuickTitle("");
      setQuickDueDate(null);
      setQuickPublishing(PublishingType.PRIVATE);
    } catch {
      return;
    } finally {
      setIsQuickAdding(false);
    }
  };

  const getDueDateLabel = () => {
    if (!quickDueDate) return null;
    const due = new Date(quickDueDate);
    const offset = dueDayOffset(due, timeZone);
    if (offset === 0) return "Today";
    if (offset === 1) return "Tomorrow";
    return due.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone });
  };

  return (
    <div className="w-full flex flex-col gap-4 pb-6">
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-2.5 sm:p-3 flex flex-col gap-2 shadow-2xs">
        <form onSubmit={handleQuickAdd} className="flex flex-wrap lg:flex-nowrap items-center gap-2 w-full">
          <div className="flex items-center gap-2 basis-full lg:basis-auto flex-1 min-w-0 px-3 py-2.5 lg:py-2 rounded-xl bg-ui-surface border border-ui-border focus-within:border-ui-accent transition-colors">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              className="flex-1 min-w-0 text-sm text-ui-text placeholder:text-ui-text-muted bg-transparent outline-none"
            />

            {quickDueDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-ui-accent/15 text-ui-accent border border-ui-accent/30 shrink-0">
                <FaCalendarAlt size={9} />
                <span>{getDueDateLabel()}</span>
                <button
                  type="button"
                  onClick={() => setQuickDueDate(null)}
                  className="hover:text-ui-danger p-0.5 cursor-pointer"
                  title="Remove due date"
                >
                  <FaTimes size={8} />
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 w-full lg:w-auto shrink-0">
            <div ref={dueDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDueDropdownOpen(!isDueDropdownOpen)}
                className={`size-10 flex items-center justify-center lg:size-auto lg:p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  quickDueDate
                    ? "border-ui-accent/40 bg-ui-accent/10 text-ui-accent"
                    : "border-ui-border bg-ui-surface text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
                }`}
                title="Set due date"
              >
                <FaCalendarAlt size={12} />
              </button>

              {isDueDropdownOpen && (
                <div className="absolute left-0 lg:left-auto lg:right-0 top-full mt-2 z-50 w-44 rounded-xl border border-ui-border bg-ui-surface-raised shadow-xl p-1.5 flex flex-col gap-1 backdrop-blur-md">
                  <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ui-text-muted border-b border-ui-border/60">
                    Quick Due Date
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickDueDate(new Date().toISOString());
                      setIsDueDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-ui-text hover:bg-ui-surface transition-colors cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const tom = new Date(Date.now() + 86400000);
                      setQuickDueDate(tom.toISOString());
                      setIsDueDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-ui-text hover:bg-ui-surface transition-colors cursor-pointer"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextW = new Date(Date.now() + 7 * 86400000);
                      setQuickDueDate(nextW.toISOString());
                      setIsDueDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-ui-text hover:bg-ui-surface transition-colors cursor-pointer"
                  >
                    Next Week
                  </button>
                  {quickDueDate && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickDueDate(null);
                        setIsDueDropdownOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer border-t border-ui-border/60 mt-0.5 pt-1.5"
                    >
                      Remove Date
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setQuickPublishing((prev) =>
                  prev === PublishingType.PRIVATE
                    ? PublishingType.PUBLIC
                    : PublishingType.PRIVATE
                )
              }
              className={`size-10 flex items-center justify-center lg:size-auto lg:p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                quickPublishing === PublishingType.PUBLIC
                  ? "border-ui-success/40 bg-ui-success/10 text-ui-success"
                  : "border-ui-border bg-ui-surface text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
              }`}
              title={
                quickPublishing === PublishingType.PUBLIC
                  ? "Task Visibility: Public"
                  : "Task Visibility: Private"
              }
            >
              {quickPublishing === PublishingType.PUBLIC ? (
                <FaGlobeAmericas size={12} />
              ) : (
                <FaLock size={12} />
              )}
            </button>

            <span className="flex-1 lg:hidden" />

            {quickTitle.trim() && (
              <button
                type="submit"
                disabled={isQuickAdding}
                className="flex items-center gap-1.5 px-4 py-2.5 max-lg:h-10 rounded-xl bg-ui-accent hover:opacity-90 text-ui-accent-contrast text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <FaPlus size={10} />
                <span>Add</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 max-lg:h-10 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-xs font-semibold text-ui-text transition-all cursor-pointer shrink-0"
              title="Open full options modal"
            >
              <FaPlus size={10} className="text-ui-accent" />
              <span>Options</span>
            </button>
          </div>
        </form>
      </div>

      <UnderlineTabs<TaskFilterType>
        tabs={tabsWithCounts}
        activeKey={activeTab}
        onChange={setActiveTab}
        bleed
      />

      {loading && tasks.length === 0 && (
        <SkeletonList count={4} lines={1} />
      )}
      {loadFailure && tasks.length === 0 && (
        <FailureInline bordered kind={loadFailure} onRetry={() => void fetchTasks()} />
      )}
      {error && (
        <div className="p-3 rounded-xl bg-ui-danger/10 border border-ui-danger/30 text-sm text-ui-danger">
          {error}
        </div>
      )}

      {filteredTasks.length > 0 ? (
        <div className="flex flex-col max-lg:-mt-2 lg:gap-2">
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
        !error && !(loadFailure && tasks.length === 0) && !(loading && tasks.length === 0) && (
          <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
              {activeTab === "COMPLETED" ? (
                <FaCheckCircle className="text-ui-success" />
              ) : activeTab === "TODAY" ? (
                <FaSun className="text-ui-warning" />
              ) : (
                <FaTasks className="text-ui-accent" />
              )}
            </div>
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-sm font-semibold text-ui-text">
                {activeTab === "COMPLETED"
                  ? "No completed tasks"
                  : activeTab === "TODAY"
                  ? "No tasks today"
                  : activeTab === "PENDING"
                  ? "No pending tasks"
                  : "No tasks"}
              </h3>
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

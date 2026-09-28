import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { ProgressCapsule } from "@/shared/components/Progress";
import { useTasksStore } from "../store/tasksStore";
import TaskJarWidget from "./TaskJarWidget";
import { FaCheckCircle, FaClock, FaCalendarDay } from "react-icons/fa";

export const TasksRightSection: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const today = new Date();
  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const endOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    23,
    59,
    59,
    999
  );

  const todayTasks = tasks.filter((t) => {
    const d = t.end_time ? new Date(t.end_time) : t.created_at ? new Date(t.created_at) : null;
    if (!d) return false;
    return d >= startOfDay && d <= endOfDay;
  });
  const todayDueCount = todayTasks.length;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Modernized Tasks Overview Widget */}
      <RightSideWrapper
        heading="Tasks Overview"
        count={total > 0 ? `${completed}/${total}` : undefined}
      >
        <div className="flex flex-col gap-3 w-full">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 w-full">
            {/* Pending Stat */}
            <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5 text-left">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ui-text-muted">
                <FaClock size={10} className="text-amber-500" />
                <span>Pending</span>
              </div>
              <span className="text-base font-bold text-ui-text tabular-nums">
                {pending}
              </span>
            </div>

            {/* Today Due Stat */}
            <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5 text-left">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ui-text-muted">
                <FaCalendarDay size={10} className="text-ui-accent" />
                <span>Today</span>
              </div>
              <span className="text-base font-bold text-ui-accent tabular-nums">
                {todayDueCount}
              </span>
            </div>

            {/* Done Stat */}
            <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5 text-left">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ui-text-muted">
                <FaCheckCircle size={10} className="text-emerald-500" />
                <span>Done</span>
              </div>
              <span className="text-base font-bold text-emerald-500 tabular-nums">
                {completed}
              </span>
            </div>
          </div>

          {/* Progress Capsule Bar */}
          <div className="flex flex-col gap-1.5 w-full pt-1 border-t border-ui-border/60">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ui-text-muted font-medium">Progress</span>
              <span className="font-bold text-ui-text tabular-nums">
                {percent}%
              </span>
            </div>

            <ProgressCapsule
              value={completed}
              max={total || 1}
              size="sm"
            />
          </div>
        </div>
      </RightSideWrapper>

      {/* Gamified Task Jar Widget */}
      <TaskJarWidget />
    </div>
  );
};

export default TasksRightSection;

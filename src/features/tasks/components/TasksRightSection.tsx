import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useTasksStore } from "../store/tasksStore";
import TaskJarWidget from "./TaskJarWidget";

export const TasksRightSection: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Slim Task Overview Widget */}
      <RightSideWrapper heading="Tasks Overview">
        <div className="flex flex-col gap-2 w-full">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ui-text-muted">Completion Rate</span>
            <span className="font-semibold text-ui-text">
              {completed}/{total} ({percent}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-ui-surface rounded-full h-2 overflow-hidden border border-ui-border">
            <div
              className="bg-ui-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${percent}%` }}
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

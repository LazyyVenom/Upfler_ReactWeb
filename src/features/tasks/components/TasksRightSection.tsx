import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useTasksStore } from "../store/tasksStore";
import { FaCheckCircle, FaClock, FaTasks } from "react-icons/fa";
import { IoFlame } from "react-icons/io5";

export const TasksRightSection: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Task Summary Widget */}
      <RightSideWrapper heading="Tasks Overview">
        <div className="flex flex-col gap-3.5 w-full">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ui-text-muted">Completion Rate</span>
            <span className="font-semibold text-ui-text">{percent}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-ui-surface rounded-full h-2 overflow-hidden border border-ui-border">
            <div
              className="bg-ui-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-ui-border bg-ui-surface">
              <FaClock className="text-amber-500 text-sm shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-ui-text-muted">Pending</span>
                <span className="text-sm font-bold text-ui-text">{pending}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-ui-border bg-ui-surface">
              <FaCheckCircle className="text-ui-success text-sm shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-ui-text-muted">Done</span>
                <span className="text-sm font-bold text-ui-text">{completed}</span>
              </div>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      {/* Daily Momentum / Tip Widget */}
      <RightSideWrapper heading="Execution Strategy">
        <div className="flex flex-col gap-2.5 w-full text-xs text-ui-text-secondary">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
            <IoFlame className="text-ui-accent text-base mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ui-text text-sm">Rule of Three</span>
              <span className="text-xs text-ui-text-muted leading-relaxed">
                Prioritize the 3 most impactful tasks each morning before checking other items.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
            <FaTasks className="text-ui-info text-base mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ui-text text-sm">Time Blocking</span>
              <span className="text-xs text-ui-text-muted leading-relaxed">
                Group similar micro-tasks together to reduce mental context switching.
              </span>
            </div>
          </div>
        </div>
      </RightSideWrapper>
    </div>
  );
};

export default TasksRightSection;

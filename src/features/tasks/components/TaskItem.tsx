import React from "react";
import type { TaskResponse } from "../store/tasksStore";
import { FaTrash, FaCheck, FaCalendarAlt } from "react-icons/fa";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";

interface TaskItemProps {
  task: TaskResponse;
  onToggle: (id: string, completed: boolean) => void;
  onDelete?: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
}) => {
  const isCompleted = Boolean(task.completed);

  return (
    <div
      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
        isCompleted
          ? "bg-ui-surface/60 border-ui-border opacity-70"
          : "bg-ui-surface border-ui-border hover:border-ui-border-bold shadow-2xs"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Custom Interactive Checkbox */}
        <button
          type="button"
          onClick={() => onToggle(task.id, isCompleted)}
          aria-label={isCompleted ? "Mark incomplete" : "Mark complete"}
          className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            isCompleted
              ? "bg-ui-bold border-ui-bold text-ui-text-inverse shadow-2xs"
              : "border-ui-border bg-ui-surface-raised hover:border-ui-accent"
          }`}
        >
          {isCompleted && <FaCheck size={10} />}
        </button>

        {/* Title and metadata */}
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className={`text-sm font-medium truncate transition-colors ${
              isCompleted
                ? "line-through text-ui-text-muted"
                : "text-ui-text"
            }`}
          >
            {task.title}
          </span>
          {task.end_time && (
            <div className="flex items-center gap-1.5 text-xs text-ui-text-muted mt-0.5 font-normal">
              <FaCalendarAlt size={10} />
              <span>
                Due {new Date(task.end_time).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {task.publishing_type && (
          <PublishingTypeBadge publishing_type={task.publishing_type} />
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            aria-label="Delete task"
            className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover rounded-lg transition-colors cursor-pointer"
          >
            <FaTrash size={12} />
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskItem;

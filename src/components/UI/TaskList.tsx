import type { PublishingType } from "../../types/publishing_types";
import PublishingTypeBadge from "./PublishingTypeBadge";

export type TaskListItem = {
  id?: string;
  title: string;
  completed?: boolean;
  publishing_type?: PublishingType;
};

type TaskListProps = {
  tasks: TaskListItem[];
  onToggle?: (id: string, completed: boolean) => void;
  showBadge?: boolean;
  emptyText?: string;
};

function TaskList({
  tasks,
  onToggle,
  showBadge = false,
  emptyText = "No tasks found.",
}: TaskListProps) {
  if (tasks.length === 0)
    return <p className="text-sm text-zinc-500 italic">{emptyText}</p>;

  return (
    <ul className="pl-2 text-zinc-700 dark:text-zinc-200">
      {tasks.map((task, i) => (
        <li key={task.id ?? i} className="mb-2 text-sm flex items-center gap-2">
          <input
            type="checkbox"
            checked={task.completed ?? false}
            onChange={
              onToggle && task.id
                ? () => onToggle(task.id!, task.completed ?? false)
                : undefined
            }
            readOnly={!onToggle || !task.id}
            className="shrink-0 accent-black dark:accent-white"
          />
          <span
            className={
              task.completed
                ? "line-through text-zinc-400 dark:text-zinc-600"
                : ""
            }
          >
            {task.title}
          </span>
          {showBadge && task.publishing_type && (
            <PublishingTypeBadge publishing_type={task.publishing_type} />
          )}
        </li>
      ))}
    </ul>
  );
}

export default TaskList;

import type { PublishingType } from "@/shared/types/publishing_types";
import { PublishingTypeBadge } from "@/shared/components/Badge";
import { CardItem } from "@/shared/components/Card";
import { MicroCheckbox } from "@/shared/components/Checkbox";

type TaskListItem = {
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
    return <p className="text-xs text-ui-text-muted italic py-1">{emptyText}</p>;

  return (
    <div className="w-full flex flex-col lg:gap-1.5">
      {tasks.map((task, i) => {
        const isCompleted = Boolean(task.completed);
        const handleToggle = () => {
          if (onToggle && task.id) {
            onToggle(task.id, isCompleted);
          }
        };

        return (
          <CardItem
            key={task.id ?? i}
            as="div"
            mobileRow
            variant={isCompleted ? "completed" : "default"}
            onClick={handleToggle}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div onClick={(e) => e.stopPropagation()}>
                <MicroCheckbox
                  checked={isCompleted}
                  onChange={handleToggle}
                  disabled={!onToggle || !task.id}
                  ariaLabel={isCompleted ? "Mark incomplete" : "Mark complete"}
                />
              </div>
              <span
                className={`text-xs font-semibold truncate transition-colors ${
                  isCompleted
                    ? "line-through text-ui-text-faded"
                    : "text-ui-text group-hover:text-ui-accent"
                }`}
                title={task.title}
              >
                {task.title}
              </span>
            </div>
            {showBadge && task.publishing_type && (
              <PublishingTypeBadge publishing_type={task.publishing_type} />
            )}
          </CardItem>
        );
      })}
    </div>
  );
}

export default TaskList;

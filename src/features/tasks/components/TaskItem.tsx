import { memo, useState, useEffect, useRef } from "react";
import type { TaskResponse } from "../store/tasksStore";
import {
  FaTrash,
  FaCalendarAlt,
  FaGlobeAmericas,
  FaLock,
  FaUserFriends,
  FaEdit,
} from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import { CardItem } from "@/shared/components/Card";
import { MicroCheckbox } from "@/shared/components/Checkbox";
import { getDueDateStatus } from "../utils/taskDateHelper";
import { useProfileTimeZone } from "@/features/profile/utils/profileDate";
import { PublishingType } from "@/shared/types/publishing_types";
import { CreateTaskModal } from "./CreateTaskModal";

interface TaskItemProps {
  task: TaskResponse;
  onToggle: (id: string, completed: boolean) => void;
  onDelete?: (id: string) => void;
}

function TaskItemView({ task, onToggle, onDelete }: TaskItemProps) {
  const isCompleted = Boolean(task.completed);
  const timeZone = useProfileTimeZone();
  const dueStatus = getDueDateStatus(task.end_time, isCompleted, timeZone);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [menuOpen]);

  const handleToggle = () => {
    onToggle(task.id, isCompleted);
  };

  return (
    <CardItem
      as="div"
      variant={isCompleted ? "completed" : "default"}
      size="md"
      onClick={handleToggle}
      className="flex items-center gap-3 group transition-all duration-200 cursor-pointer select-none max-lg:rounded-none max-lg:border-0 max-lg:border-b max-lg:last:border-b-0 max-lg:bg-transparent max-lg:shadow-none max-lg:px-0 max-lg:py-1 max-lg:min-h-12"
    >
      <div onClick={(e) => e.stopPropagation()}>
        <MicroCheckbox
          checked={isCompleted}
          size="sm"
          onChange={handleToggle}
          ariaLabel={isCompleted ? "Mark incomplete" : "Mark complete"}
        />
      </div>

      <span
        className={`flex-1 min-w-0 truncate text-[15px] lg:text-sm font-medium transition-colors ${
          isCompleted
            ? "line-through text-ui-text-muted/60"
            : "text-ui-text group-hover:text-ui-text"
        }`}
        title={task.title}
      >
        {task.title}
      </span>

      <div className="flex items-center gap-2 shrink-0">
        {dueStatus && (
          <>
            <div
              className={`hidden lg:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs tabular-nums select-none ${dueStatus.statusClass}`}
            >
              <FaCalendarAlt size={10} className="shrink-0" />
              <span>{dueStatus.label}</span>
            </div>
            <span
              className={`lg:hidden inline-flex items-center gap-1 text-xs tabular-nums ${
                dueStatus.isOverdue
                  ? "text-ui-danger"
                  : dueStatus.isToday
                    ? "text-ui-accent"
                    : "text-ui-text-muted"
              }`}
            >
              <FaCalendarAlt size={10} className="shrink-0" />
              {dueStatus.shortLabel}
            </span>
          </>
        )}

        {task.publishing_type === PublishingType.PUBLIC ? (
          <span
            className="text-ui-text-muted hover:text-ui-text p-1 transition-colors cursor-default"
            title="Public"
          >
            <FaGlobeAmericas size={11} />
          </span>
        ) : task.publishing_type === PublishingType.FRIENDS ? (
          <span
            className="text-ui-text-muted hover:text-ui-text p-1 transition-colors cursor-default"
            title="Friends"
          >
            <FaUserFriends size={11} />
          </span>
        ) : (
          <span
            className="max-lg:hidden text-ui-text-muted hover:text-ui-text p-1 transition-colors cursor-default"
            title="Private"
          >
            <FaLock size={10} />
          </span>
        )}
      </div>

      <div
        className="relative shrink-0 lg:-ml-1"
        ref={menuRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(!menuOpen);
          }}
          title="Task options"
          aria-label="Task options"
          aria-expanded={menuOpen}
          className={`size-10 -mr-2 flex items-center justify-center lg:size-auto lg:mr-0 lg:p-1.5 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-lg transition-colors cursor-pointer ${
            menuOpen ? "bg-ui-hover text-ui-text" : ""
          }`}
        >
          <IoEllipsisVertical size={13} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 z-30 w-40 lg:w-32 rounded-xl border border-ui-border bg-ui-surface p-1 shadow-lg flex flex-col gap-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                setIsEditOpen(true);
              }}
              className="flex items-center gap-2 w-full px-3 py-2.5 lg:px-2.5 lg:py-1.5 text-sm lg:text-xs font-medium rounded-lg text-ui-text hover:bg-ui-hover transition-colors cursor-pointer text-left"
            >
              <FaEdit size={11} className="text-ui-text-muted shrink-0" />
              <span>Edit</span>
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onDelete(task.id);
                }}
                className="flex items-center gap-2 w-full px-3 py-2.5 lg:px-2.5 lg:py-1.5 text-sm lg:text-xs font-medium rounded-lg text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer text-left"
              >
                <FaTrash size={11} className="shrink-0" />
                <span>Delete</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isEditOpen && (
        <div onClick={(e) => e.stopPropagation()}>
          <CreateTaskModal
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            initialTask={task}
          />
        </div>
      )}
    </CardItem>
  );
}

export const TaskItem = memo(TaskItemView);

export default TaskItem;

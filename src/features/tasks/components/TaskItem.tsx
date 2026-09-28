import React, { useState, useEffect, useRef } from "react";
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
import { PublishingType } from "@/shared/types/publishing_types";
import { CreateTaskModal } from "./CreateTaskModal";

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
  const dueStatus = getDueDateStatus(task.end_time, isCompleted);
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
      className="flex items-center justify-between gap-3 group transition-all duration-200 cursor-pointer select-none"
    >
      {/* Left: Checkbox + Title */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div onClick={(e) => e.stopPropagation()}>
          <MicroCheckbox
            checked={isCompleted}
            size="sm"
            onChange={handleToggle}
            ariaLabel={isCompleted ? "Mark incomplete" : "Mark complete"}
          />
        </div>

        <span
          className={`text-sm font-medium transition-colors truncate ${
            isCompleted
              ? "line-through text-ui-text-muted/60"
              : "text-ui-text group-hover:text-ui-text-heading"
          }`}
          title={task.title}
        >
          {task.title}
        </span>
      </div>

      {/* Right: Due Date + Simple Visibility Icon + Delete Action */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Due Date Chip */}
        {dueStatus && (
          <div
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs tabular-nums select-none ${dueStatus.statusClass}`}
          >
            <FaCalendarAlt size={10} className="shrink-0" />
            <span>{dueStatus.label}</span>
          </div>
        )}

        {/* Simple Neutral Visibility Icon */}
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
            className="text-ui-text-muted hover:text-ui-text p-1 transition-colors cursor-default"
            title="Private"
          >
            <FaLock size={10} />
          </span>
        )}

        {/* 3-dots Menu for Edit & Delete */}
        <div
          className="relative"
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
            className={`p-1.5 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-lg transition-colors cursor-pointer ${
              menuOpen ? "bg-ui-hover text-ui-text" : ""
            }`}
          >
            <IoEllipsisVertical size={13} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 z-30 w-32 rounded-xl border border-ui-border bg-ui-surface p-1 shadow-lg flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  setIsEditOpen(true);
                }}
                className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs font-medium rounded-lg text-ui-text hover:bg-ui-hover transition-colors cursor-pointer text-left"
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
                  className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs font-medium rounded-lg text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer text-left"
                >
                  <FaTrash size={11} className="shrink-0" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Task Modal */}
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
};

export default TaskItem;

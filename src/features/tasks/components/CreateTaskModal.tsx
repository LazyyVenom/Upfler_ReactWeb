import React, { useState, useEffect } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import { SegmentedToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import { useTasksStore, type TaskResponse } from "../store/tasksStore";
import { localDateKey } from "@/shared/utils/date";
import { FaGlobeAmericas, FaUserFriends, FaLock } from "react-icons/fa";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTask?: TaskResponse | null;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  initialTask,
}) => {
  const [title, setTitle] = useState(initialTask?.title || "");
  const [dueDate, setDueDate] = useState(
    initialTask?.end_time
      ? localDateKey(new Date(initialTask.end_time))
      : ""
  );
  const [publishingType, setPublishingType] = useState<PublishingType>(
    initialTask?.publishing_type || PublishingType.PRIVATE
  );
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createTask = useTasksStore((s) => s.createTask);
  const updateTask = useTasksStore((s) => s.updateTask);

  useEffect(() => {
    if (isOpen) {
      setSubmitError(null);
      if (initialTask) {
        setTitle(initialTask.title);
        setDueDate(
          initialTask.end_time
            ? localDateKey(new Date(initialTask.end_time))
            : ""
        );
        setPublishingType(initialTask.publishing_type || PublishingType.PRIVATE);
      } else {
        setTitle("");
        setDueDate("");
        setPublishingType(PublishingType.PRIVATE);
      }
    }
  }, [isOpen, initialTask]);

  const reset = () => {
    setTitle("");
    setDueDate("");
    setPublishingType(PublishingType.PRIVATE);
    setSubmitError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || loading) return;

    const endTime = dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : null;
    try {
      setLoading(true);
      setSubmitError(null);
      if (initialTask) {
        await updateTask(initialTask.id, {
          title: title.trim(),
          end_time: endTime,
          publishing_type: publishingType,
        });
      } else {
        await createTask({
          title: title.trim(),
          end_time: endTime ?? undefined,
          publishing_type: publishingType,
        });
      }
      handleClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      onClose={handleClose}
      label={initialTask ? "Edit Task" : "Create New Task"}
      className="max-w-lg w-full text-left"
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="pr-6">
          <h2 className="text-lg font-bold text-ui-text-heading">
            {initialTask ? "Edit Task" : "Add New Task"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Task Title
            </label>
            <input
              type="text"
              required
              placeholder="Task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-ui-border">
            <span className="text-xs font-semibold text-ui-text-heading">
              Visibility
            </span>
            <SegmentedToggle<PublishingType>
              options={[
                {
                  key: PublishingType.PUBLIC,
                  label: "Public",
                  icon: <FaGlobeAmericas size={10} />,
                },
                {
                  key: PublishingType.FRIENDS,
                  label: "Friends",
                  icon: <FaUserFriends size={10} />,
                },
                {
                  key: PublishingType.PRIVATE,
                  label: "Private",
                  icon: <FaLock size={10} />,
                },
              ]}
              activeKey={publishingType}
              onChange={setPublishingType}
              size="sm"
            />
          </div>

          {submitError && (
            <p className="text-xs text-ui-danger">{submitError}</p>
          )}

          <div className="flex items-center gap-2 justify-end pt-2 border-t border-ui-border">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={loading}>
              {initialTask ? "Save" : "Add Task"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default CreateTaskModal;

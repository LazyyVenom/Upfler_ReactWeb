import React, { useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import { PublishingType } from "@/shared/types/publishing_types";
import { useTasksStore } from "../store/tasksStore";
import { FaGlobeAmericas, FaUserFriends, FaLock } from "react-icons/fa";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [publishingType, setPublishingType] = useState<PublishingType>(
    PublishingType.PRIVATE,
  );
  const [loading, setLoading] = useState(false);

  const createTask = useTasksStore((s) => s.createTask);

  const reset = () => {
    setTitle("");
    setDueDate("");
    setPublishingType(PublishingType.PRIVATE);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || loading) return;

    try {
      setLoading(true);
      await createTask({
        title: title.trim(),
        end_time: dueDate ? new Date(dueDate).toISOString() : undefined,
        publishing_type: publishingType,
      });
      handleClose();
    } catch {
      // error handled in store
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      onClose={handleClose}
      label="Create New Task"
      className="max-w-lg w-full text-left"
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-1 pr-6">
          <h2 className="text-lg font-bold text-ui-text-heading">
            Add New Task
          </h2>
          <p className="text-xs text-ui-text-muted">
            Plan your day and track your action items.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Task Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Complete quarterly report draft..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Due Date (Optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          {/* Visibility & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-ui-border">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-ui-text-muted">
                Visibility:
              </span>
              <div className="flex rounded-xl border border-ui-border p-0.5 bg-ui-surface-raised">
                {[
                  {
                    type: PublishingType.PUBLIC,
                    label: "Public",
                    icon: <FaGlobeAmericas size={10} />,
                  },
                  {
                    type: PublishingType.FRIENDS,
                    label: "Friends",
                    icon: <FaUserFriends size={10} />,
                  },
                  {
                    type: PublishingType.PRIVATE,
                    label: "Private",
                    icon: <FaLock size={10} />,
                  },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setPublishingType(item.type)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                      publishingType === item.type
                        ? "bg-ui-bold text-ui-text-inverse shadow-2xs font-semibold"
                        : "text-ui-text-muted hover:text-ui-text"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 justify-end">
              <OutlineButton type="button" onClick={handleClose}>
                Cancel
              </OutlineButton>
              <DarkButton type="submit" disabled={loading}>
                {loading ? "Creating..." : "Add Task"}
              </DarkButton>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default CreateTaskModal;

import React, { useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import { VisibilityToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import { useGoalsStore, type GoalResponse } from "../store/goalsStore";
import { FaTrash } from "react-icons/fa";

interface GoalModalProps {
  goal: GoalResponse | null;
  onClose: () => void;
}

const inputClass =
  "w-full px-3.5 py-2.5 text-xs bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors";

export const GoalModal: React.FC<GoalModalProps> = ({ goal, onClose }) => {
  const createGoal = useGoalsStore((s) => s.createGoal);
  const updateGoal = useGoalsStore((s) => s.updateGoal);
  const deleteGoal = useGoalsStore((s) => s.deleteGoal);

  const [title, setTitle] = useState(goal?.title ?? "");
  const [description, setDescription] = useState(goal?.description ?? "");
  const [quote, setQuote] = useState(goal?.quote ?? "");
  const [publishingType, setPublishingType] = useState<PublishingType>(
    goal?.publishing_type ?? PublishingType.PRIVATE,
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    const input = {
      title: title.trim(),
      description: description.trim() || null,
      quote: quote.trim() || null,
      publishing_type: publishingType,
    };
    setSaving(true);
    setError(null);
    try {
      if (goal) await updateGoal(goal.id, input);
      else await createGoal(input);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save goal");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!goal || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteGoal(goal.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete goal");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      label={goal ? "Edit goal" : "Add goal"}
      className="max-w-lg w-full text-left"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-ui-text-heading pr-6">
          {goal ? "Edit Goal" : "Add Goal"}
        </h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-title" className="text-xs font-semibold text-ui-text-heading">
            Title
          </label>
          <input
            id="goal-title"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-description" className="text-xs font-semibold text-ui-text-heading">
            Description
          </label>
          <textarea
            id="goal-description"
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-quote" className="text-xs font-semibold text-ui-text-heading">
            Quote
          </label>
          <input
            id="goal-quote"
            type="text"
            maxLength={500}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-ui-border">
          <span className="text-xs font-semibold text-ui-text-heading">Visibility</span>
          <VisibilityToggle value={publishingType} onChange={setPublishingType} />
        </div>

        {error && <p className="text-xs text-ui-danger">{error}</p>}

        <div className="flex items-center gap-2 pt-2 border-t border-ui-border">
          {goal && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<FaTrash size={10} />}
              isLoading={deleting}
              onClick={handleDelete}
              className="text-ui-danger hover:text-ui-danger"
            >
              Delete
            </Button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={saving} disabled={!title.trim()}>
              {goal ? "Save" : "Add Goal"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default GoalModal;

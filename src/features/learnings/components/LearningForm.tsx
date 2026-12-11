import { useState } from "react";
import { FaLightbulb } from "react-icons/fa";
import { getApiError } from "@/core/api/errors";
import { Button } from "@/shared/components/Button";
import { VisibilityToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import type { CreateLearningData } from "../services/learningsApi";
import LearningCategoryInput from "./LearningCategoryInput";

interface LearningFormInitial {
  title: string;
  takeaway?: string | null;
  category?: string | null;
  publishing_type?: PublishingType | null;
}

interface LearningFormProps {
  initial?: LearningFormInitial | null;
  onSubmit: (data: CreateLearningData) => Promise<void>;
  onCancel: () => void;
}

function LearningForm({ initial, onSubmit, onCancel }: LearningFormProps) {
  const isEditing = Boolean(initial);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [takeaway, setTakeaway] = useState(initial?.takeaway ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [publishingType, setPublishingType] = useState<PublishingType>(
    initial?.publishing_type ?? PublishingType.PRIVATE,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !title.trim()) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        takeaway: takeaway.trim() || null,
        category: category.trim() || null,
        publishing_type: publishingType,
      });
    } catch (err) {
      setSubmitError(getApiError(err, "Failed to save learning"));
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-3 shadow-2xs"
    >
      <span className="text-xs sm:text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
        <FaLightbulb size={13} className="text-ui-accent" />{" "}
        {isEditing ? "Edit Learning" : "New Learning Takeaway"}
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          required
          maxLength={200}
          aria-label="Title"
          placeholder="Topic / Title (e.g. Distributed Consensus)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
        />
        <LearningCategoryInput
          value={category}
          onChange={setCategory}
          className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
        />
      </div>
      <textarea
        rows={3}
        maxLength={5000}
        aria-label="Takeaway"
        placeholder="Key takeaway (optional)"
        value={takeaway}
        onChange={(e) => setTakeaway(e.target.value)}
        className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent resize-none leading-relaxed"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ui-text">Visibility</span>
        <VisibilityToggle value={publishingType} onChange={setPublishingType} />
      </div>
      {submitError && (
        <span className="text-xs text-ui-danger">{submitError}</span>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" isLoading={submitting} disabled={!title.trim()}>
          Save Learning
        </Button>
      </div>
    </form>
  );
}

export default LearningForm;

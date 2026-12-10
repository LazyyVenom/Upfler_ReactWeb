import React, { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import Dropdown from "@/shared/components/Dropdown/Dropdown";
import {
  fetchCategories,
  type CategoryResponse,
} from "@/features/profile/services/categoriesApi";
import {
  useTemplateDataStore,
  type HabitType,
} from "@/features/habits/store/habitTemplateStore";
import type { HabitTemplateDetails } from "@/features/habits/services/habitsApi";
import { validateHabitTemplate } from "@/features/habits/validation/habitTemplateSchema";

const HABIT_TYPE_OPTIONS: { value: HabitType; label: string }[] = [
  { value: "POSITIVE", label: "Positive" },
  { value: "NEGATIVE", label: "Negative" },
  { value: "NEUTRAL", label: "Neutral" },
];

interface OwnedTemplate {
  id: string;
  name: string;
  category_id: string;
  category_name: string;
  habit_type: string;
  unit_id: string;
}

interface HabitTemplateOwnerActionsProps {
  template: OwnedTemplate;
  variant?: "icons" | "buttons";
  onUpdated?: (template: HabitTemplateDetails) => void;
  onDeleted?: () => void;
}

function EditTemplateModal({
  template,
  onClose,
  onUpdated,
}: {
  template: OwnedTemplate;
  onClose: () => void;
  onUpdated?: (template: HabitTemplateDetails) => void;
}) {
  const updateTemplate = useTemplateDataStore((s) => s.updateTemplate);
  const [name, setName] = useState(template.name);
  const [categoryId, setCategoryId] = useState(template.category_id);
  const [habitType, setHabitType] = useState<HabitType>(template.habit_type as HabitType);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryOptions = categories.length
    ? categories.map((c) => ({ value: c.id, label: c.name }))
    : [{ value: template.category_id, label: template.category_name }];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = validateHabitTemplate({
      name,
      category_id: categoryId,
      habit_type: habitType,
      unit_id: template.unit_id,
    });
    if (invalid) {
      setError(invalid);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateTemplate(template.id, {
        name: name.trim(),
        category_id: categoryId,
        habit_type: habitType,
      });
      onUpdated?.(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update template");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Edit Template" className="max-w-lg w-full text-left">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={`template-name-${template.id}`} className="block mb-1 text-sm">
            Name
          </label>
          <input
            id={`template-name-${template.id}`}
            className="w-full border border-ui-border rounded-xl px-3.5 py-2.5 bg-ui-surface text-ui-text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
          />
        </div>
        <div>
          <span className="block mb-1 text-sm">Category</span>
          <Dropdown
            className="w-full"
            options={categoryOptions}
            value={categoryId}
            onChange={setCategoryId}
          />
        </div>
        <div>
          <span className="block mb-1 text-sm">Habit Type</span>
          <Dropdown
            className="w-full"
            options={HABIT_TYPE_OPTIONS}
            value={habitType}
            onChange={setHabitType}
          />
        </div>
        {error && <p className="text-sm text-ui-danger">{error}</p>}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={saving}>
            Save Template
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteTemplateModal({
  template,
  onClose,
  onDeleted,
}: {
  template: OwnedTemplate;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const deleteTemplate = useTemplateDataStore((s) => s.deleteTemplate);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteTemplate(template.id);
      onClose();
      onDeleted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete template");
      setDeleting(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      title={`Delete template "${template.name}"?`}
      description="This permanently deletes the template you created"
      icon={
        <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 text-ui-danger">
          <FaTrash size={18} />
        </div>
      }
      className="max-w-md w-full text-left"
    >
      <div className="flex flex-col gap-4 text-left">
        <p className="text-sm text-ui-text leading-relaxed">
          The template will disappear from Your Templates and Start New Habit. If it is in your
          habits, it will be removed along with its logs and streak. This can't be undone.
        </p>
        {error && <p className="text-xs text-ui-danger">{error}</p>}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={deleting}
            onClick={handleDelete}
          >
            Delete Template
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function HabitTemplateOwnerActions({
  template,
  variant = "buttons",
  onUpdated,
  onDeleted,
}: HabitTemplateOwnerActionsProps) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const close = () => setMode(null);

  return (
    <>
      {variant === "icons" ? (
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setMode("edit")}
            aria-label={`Edit template ${template.name}`}
            title="Edit template"
            className="w-9 h-9 lg:w-7 lg:h-7 flex items-center justify-center rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
          >
            <FaEdit size={11} />
          </button>
          <button
            type="button"
            onClick={() => setMode("delete")}
            aria-label={`Delete template ${template.name}`}
            title="Delete template"
            className="w-9 h-9 lg:w-7 lg:h-7 flex items-center justify-center rounded-lg text-ui-text-muted hover:text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer"
          >
            <FaTrash size={11} />
          </button>
        </div>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            size="xs"
            leftIcon={<FaEdit size={11} />}
            onClick={() => setMode("edit")}
          >
            Edit Template
          </Button>
          <Button
            type="button"
            variant="danger"
            size="xs"
            leftIcon={<FaTrash size={11} />}
            onClick={() => setMode("delete")}
          >
            Delete Template
          </Button>
        </>
      )}
      {mode === "edit" && (
        <EditTemplateModal template={template} onClose={close} onUpdated={onUpdated} />
      )}
      {mode === "delete" && (
        <DeleteTemplateModal template={template} onClose={close} onDeleted={onDeleted} />
      )}
    </>
  );
}

export default HabitTemplateOwnerActions;

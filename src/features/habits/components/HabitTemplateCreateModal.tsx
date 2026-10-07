import React, { useEffect, useState } from "react";
import {
  useTemplateDataStore,
  type HabitType,
} from "@/features/habits/store/habitTemplateStore";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import Dropdown from "@/shared/components/Dropdown/Dropdown";
import {
  fetchCategories,
  type CategoryResponse,
} from "@/features/profile/services/categoriesApi";
import { useNavigate } from "react-router-dom";
import { validateHabitTemplate } from "@/features/habits/validation/habitTemplateSchema";

const HABIT_TYPE_OPTIONS: { value: HabitType; label: string }[] = [
  { value: "POSITIVE", label: "Positive" },
  { value: "NEGATIVE", label: "Negative" },
  { value: "NEUTRAL", label: "Neutral" },
];

function HabitTemplateCreateModal({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [habitType, setHabitType] = useState<HabitType>("POSITIVE");
  const [unitId, setUnitId] = useState("");
  const [iconId, setIconId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const createTemplate = useTemplateDataStore((s) => s.createTemplate);
  const loading = useTemplateDataStore((s) => s.creating);
  const close = onClose ?? (() => navigate("/habits"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const invalid = validateHabitTemplate({
      name,
      category_id: categoryId,
      habit_type: habitType,
      unit_id: unitId,
    });
    if (invalid) {
      setErrorMsg(invalid);
      return;
    }
    try {
      await createTemplate({
        name,
        category_id: categoryId,
        habit_type: habitType,
        unit_id: unitId.trim(),
        icon_id: iconId,
      });
      close();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create template");
    }
  };

  return (
    <Modal
      onClose={close}
      className="max-w-lg w-full"
      label="Create habit template"
    >
      <h2 className="text-xl font-bold mb-4">Create Habit Template</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Name:</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Category:</label>
          <Dropdown
            className="w-full"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            value={categoryId}
            onChange={setCategoryId}
            placeholder="Select a category"
          />
        </div>
        <div>
          <label className="block mb-1">Habit Type:</label>
          <Dropdown
            className="w-full"
            options={HABIT_TYPE_OPTIONS}
            value={habitType}
            onChange={setHabitType}
          />
        </div>
        <div>
          <label className="block mb-1">Unit ID:</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Icon ID (optional):</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={iconId ?? ""}
            onChange={(e) => setIconId(e.target.value || null)}
          />
        </div>
        {errorMsg && <div className="text-ui-danger text-sm">{errorMsg}</div>}
        <div className="flex justify-center gap-4 mt-4">
          <Button type="submit" isLoading={loading}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default HabitTemplateCreateModal;

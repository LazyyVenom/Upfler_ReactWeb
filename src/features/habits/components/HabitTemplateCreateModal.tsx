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
import {
  fetchHabitUnits,
  type HabitUnit,
} from "@/features/habits/services/habitsApi";
import { useNavigate } from "react-router-dom";
import { validateHabitTemplate } from "@/features/habits/validation/habitTemplateSchema";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";

const HABIT_TYPE_OPTIONS: { value: HabitType; label: string }[] = [
  { value: "POSITIVE", label: "Positive" },
  { value: "NEGATIVE", label: "Negative" },
  { value: "NEUTRAL", label: "Neutral" },
];

function HabitTemplateCreateModal() {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [habitType, setHabitType] = useState<HabitType>("POSITIVE");
  const [unitId, setUnitId] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [units, setUnits] = useState<HabitUnit[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsFailure, setOptionsFailure] = useState<FailureKind | null>(null);
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchHabitUnits()])
      .then(([cats, unitItems]) => {
        if (!active) return;
        setCategories(cats);
        setUnits(unitItems);
      })
      .catch((err: unknown) => {
        if (active) setOptionsFailure(failureKindFromError(err));
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [optionsAttempt]);
  const createTemplate = useTemplateDataStore((s) => s.createTemplate);
  const loading = useTemplateDataStore((s) => s.creating);
  const close = () => navigate("/habits");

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
      const id = await createTemplate({
        name: name.trim(),
        category_id: categoryId,
        habit_type: habitType,
        unit_id: unitId,
      });
      navigate(`/habits/${id}`, { replace: true, state: { add: true } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create template");
    }
  };

  return (
    <Modal
      onClose={close}
      className="max-w-lg w-full"
      title="New template"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Name</label>
          <input
            aria-label="Name"
            className="w-full border border-ui-border rounded-xl px-3.5 py-2.5 bg-ui-surface lg:border-current lg:rounded lg:px-2 lg:py-1 lg:bg-transparent"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Category</label>
          <Dropdown
            className="w-full"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            value={categoryId}
            onChange={setCategoryId}
            placeholder={optionsLoading ? "Loading..." : "Select a category"}
            disabled={optionsLoading || optionsFailure !== null}
          />
        </div>
        <div>
          <label className="block mb-1">Type</label>
          <Dropdown
            className="w-full"
            options={HABIT_TYPE_OPTIONS}
            value={habitType}
            onChange={setHabitType}
          />
        </div>
        <div>
          <label className="block mb-1">Unit</label>
          <Dropdown
            className="w-full"
            options={units.map((u) => ({
              value: u.id,
              label: u.abbreviation ? `${u.name} (${u.abbreviation})` : u.name,
            }))}
            value={unitId}
            onChange={setUnitId}
            placeholder={optionsLoading ? "Loading..." : "Select a unit"}
            disabled={optionsLoading || optionsFailure !== null}
          />
        </div>
        {optionsFailure && (
          <FailureInline
            compact
            bordered
            kind={optionsFailure}
            onRetry={() => {
              setOptionsFailure(null);
              setOptionsLoading(true);
              setOptionsAttempt((n) => n + 1);
            }}
          />
        )}
        {errorMsg && <div className="text-ui-danger text-sm">{errorMsg}</div>}
        <div className="flex justify-center gap-4 mt-4">
          <Button
            type="submit"
            className="w-full lg:w-auto"
            isLoading={loading}
            disabled={optionsLoading || optionsFailure !== null}
          >
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default HabitTemplateCreateModal;

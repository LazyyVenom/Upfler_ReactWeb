import React, { useState } from "react";
import { useTemplateDataStore } from "../../../store/habitTemplateStore";
import Modal from "../common/Modal";
import { useNavigate } from "react-router-dom";

function HabitTemplateCreateModal({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [habitType, setHabitType] = useState("");
  const [unitId, setUnitId] = useState("");
  const [iconId, setIconId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();
  const { createTemplate, loading, error } = useTemplateDataStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name || !categoryId || !habitType || !unitId) {
      setErrorMsg("All fields are required.");
      return;
    }
    try {
      await createTemplate({
        name,
        category_id: categoryId,
        habit_type: habitType,
        unit_id: unitId,
        icon_id: iconId,
      });
      if (onClose) onClose();
    } catch (e) {
      // error handled by store
    }
  };

  return (
    <Modal
      onClose={
        onClose ||
        (() => {
          navigate("/habits");
        })
      }
      className="max-w-lg w-full"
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
          <label className="block mb-1">Category ID:</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Habit Type:</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={habitType}
            onChange={(e) => setHabitType(e.target.value)}
            required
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
        {(errorMsg || error) && (
          <div className="text-red-600 text-sm">{errorMsg || error}</div>
        )}
        <div className="flex justify-center gap-4 mt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-amber-500 text-ui-text-inverse rounded hover:bg-amber-600 transition"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default HabitTemplateCreateModal;

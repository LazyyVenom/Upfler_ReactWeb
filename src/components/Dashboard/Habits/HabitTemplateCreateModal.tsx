import React, { useState } from "react";
import { useTemplateDataStore } from "../../../store/habitTemplateStore";

function HabitTemplateCreateModal({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [habitType, setHabitType] = useState("");
  const [unitId, setUnitId] = useState("");
  const [iconId, setIconId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Habit Template</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Name:</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Category ID:</label>
            <input
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Habit Type:</label>
            <input
              value={habitType}
              onChange={(e) => setHabitType(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Unit ID:</label>
            <input
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Icon ID (optional):</label>
            <input
              value={iconId ?? ""}
              onChange={(e) => setIconId(e.target.value || null)}
            />
          </div>
          {(errorMsg || error) && (
            <div className="error">{errorMsg || error}</div>
          )}
          <div style={{ marginTop: 16 }}>
            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </button>
            {onClose && (
              <button type="button" onClick={onClose} style={{ marginLeft: 8 }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default HabitTemplateCreateModal;

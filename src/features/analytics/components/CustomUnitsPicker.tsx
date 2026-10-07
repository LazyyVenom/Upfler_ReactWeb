import React, { useState, useMemo } from "react";
import {
  useCustomUnitsStore,
} from "@/features/analytics/store/customUnitsStore";
import { FaPlus, FaCheck, FaTimes } from "react-icons/fa";

interface CustomUnitsPickerProps {
  selectedUnit: string;
  selectedPosition: "prefix" | "suffix";
  onSelectUnit: (unit: string, position: "prefix" | "suffix") => void;
}

type CategoryTab = "all" | "custom" | "reading" | "finance" | "fitness" | "productivity";

export const CustomUnitsPicker: React.FC<CustomUnitsPickerProps> = ({
  selectedUnit,
  selectedPosition,
  onSelectUnit,
}) => {
  const standardUnits = useCustomUnitsStore((s) => s.standardUnits);
  const customUnits = useCustomUnitsStore((s) => s.customUnits);
  const addCustomUnit = useCustomUnitsStore((s) => s.addCustomUnit);
  const removeCustomUnit = useCustomUnitsStore((s) => s.removeCustomUnit);
  const unitsError = useCustomUnitsStore((s) => s.error);

  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newUnitLabel, setNewUnitLabel] = useState("");
  const [newUnitPosition, setNewUnitPosition] = useState<"prefix" | "suffix">("suffix");

  const allUnits = useMemo(
    () => [...customUnits, ...standardUnits],
    [customUnits, standardUnits]
  );

  const filteredUnits = useMemo(() => {
    return allUnits.filter((u) => {
      if (activeTab === "all") return true;
      if (activeTab === "custom") return !u.isSystem;
      return u.category === activeTab;
    });
  }, [allUnits, activeTab]);

  const handleSaveCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newUnitLabel.trim();
    if (!clean) return;

    const created = await addCustomUnit({
      label: clean,
      value: clean,
      position: newUnitPosition,
    });
    if (!created) return;

    onSelectUnit(created.value, created.position);
    setNewUnitLabel("");
    setIsAddingNew(false);
  };

  const handleRemoveCustom = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    removeCustomUnit(id);
  };

  return (
    <div className="flex flex-col gap-2 p-3 rounded-xl border border-ui-border bg-ui-surface-raised">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-ui-text-heading">
          Unit of Measure
        </label>
        <div className="flex items-center gap-1 text-[11px] text-ui-text-muted">
          <span>Placement:</span>
          <button
            type="button"
            onClick={() => onSelectUnit(selectedUnit, "prefix")}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              selectedPosition === "prefix"
                ? "bg-ui-accent text-ui-accent-contrast font-bold"
                : "hover:text-ui-text bg-ui-surface border border-ui-border"
            }`}
          >
            Prefix (₹100)
          </button>
          <button
            type="button"
            onClick={() => onSelectUnit(selectedUnit, "suffix")}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              selectedPosition === "suffix"
                ? "bg-ui-accent text-ui-accent-contrast font-bold"
                : "hover:text-ui-text bg-ui-surface border border-ui-border"
            }`}
          >
            Suffix (10 Ch)
          </button>
        </div>
      </div>

      {/* Manual Input with Current Selection */}
      <div className="relative">
        <input
          type="text"
          value={selectedUnit}
          onChange={(e) => onSelectUnit(e.target.value, selectedPosition)}
          placeholder="Type or pick a unit (e.g. Chapters, Pages, ₹, Pushups)..."
          className="w-full px-3 py-2 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors pr-24"
        />
        <button
          type="button"
          onClick={() => setIsAddingNew(!isAddingNew)}
          className="absolute right-1.5 top-1.5 bottom-1.5 px-2.5 rounded-lg text-xs font-semibold bg-ui-surface-overlay/80 hover:bg-ui-accent hover:text-ui-accent-contrast border border-ui-border text-ui-text transition-all flex items-center gap-1 cursor-pointer"
        >
          <FaPlus size={8} />
          <span>Custom</span>
        </button>
      </div>

      {/* Add Custom Unit Inline Expandable Drawer */}
      {isAddingNew && (
        <form
          onSubmit={handleSaveCustom}
          className="flex flex-col gap-2 p-2.5 rounded-xl border border-ui-accent/30 bg-ui-accent/5 animate-in fade-in"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ui-accent">
              Create New Custom Unit
            </span>
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="p-1 text-ui-text-muted hover:text-ui-text cursor-pointer"
            >
              <FaTimes size={10} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={newUnitLabel}
              onChange={(e) => setNewUnitLabel(e.target.value)}
              maxLength={16}
              placeholder="e.g. Chapters, Cups, PRs, Coins"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent"
              autoFocus
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setNewUnitPosition("suffix")}
                className={`flex-1 py-1.5 text-xs rounded-lg font-semibold border cursor-pointer transition-colors text-center ${
                  newUnitPosition === "suffix"
                    ? "bg-ui-accent text-ui-accent-contrast border-ui-accent"
                    : "bg-ui-surface border-ui-border text-ui-text"
                }`}
              >
                After (10 Ch)
              </button>
              <button
                type="button"
                onClick={() => setNewUnitPosition("prefix")}
                className={`flex-1 py-1.5 text-xs rounded-lg font-semibold border cursor-pointer transition-colors text-center ${
                  newUnitPosition === "prefix"
                    ? "bg-ui-accent text-ui-accent-contrast border-ui-accent"
                    : "bg-ui-surface border-ui-border text-ui-text"
                }`}
              >
                Before ($10)
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-0.5">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-2.5 py-1 text-xs rounded-lg text-ui-text-muted hover:text-ui-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newUnitLabel.trim()}
              className="px-3 py-1 text-xs font-bold rounded-lg bg-ui-accent text-ui-accent-contrast shadow-2xs hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              Save & Pick Unit
            </button>
          </div>
        </form>
      )}

      {unitsError && (
        <p className="text-xs text-ui-danger">{unitsError}</p>
      )}

      {/* Category Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {(
          [
            { key: "all", label: "All" },
            { key: "custom", label: `My Custom (${customUnits.length})` },
            { key: "reading", label: "Reading" },
            { key: "finance", label: "Finance" },
            { key: "fitness", label: "Fitness" },
            { key: "productivity", label: "Productivity" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
              activeTab === tab.key
                ? "bg-ui-accent/15 text-ui-accent border border-ui-accent/30"
                : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filtered Unit Pills Grid */}
      <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto pr-1">
        {filteredUnits.length === 0 ? (
          <div className="w-full text-center py-3 text-xs text-ui-text-muted">
            No units in this category. Click "+ Custom" above to add your own!
          </div>
        ) : (
          filteredUnits.map((u) => {
            const isSelected =
              selectedUnit.trim().toLowerCase() === u.value.trim().toLowerCase();

            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectUnit(u.value, u.position)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer shadow-2xs ${
                  isSelected
                    ? "border-ui-accent bg-ui-accent/15 text-ui-accent font-bold ring-1 ring-ui-accent/30"
                    : "border-ui-border bg-ui-surface hover:border-ui-border-bold hover:bg-ui-hover text-ui-text"
                }`}
              >
                {isSelected && <FaCheck size={9} className="text-ui-accent" />}
                <span>{u.label}</span>
                {!u.isSystem && (
                  <span
                    onClick={(e) => handleRemoveCustom(e, u.id)}
                    title="Remove custom unit"
                    className="p-0.5 rounded-full hover:bg-ui-danger/20 text-ui-text-muted hover:text-ui-danger transition-colors ml-0.5"
                  >
                    <FaTimes size={8} />
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CustomUnitsPicker;

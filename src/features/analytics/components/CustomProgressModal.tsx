import React, { useEffect, useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import {
  useCustomProgressStore,
  COLOR_THEMES,
  type ColorThemeKey,
  type CustomProgressItem,
} from "@/features/analytics/store/customProgressStore";
import CustomUnitsPicker from "@/features/analytics/components/CustomUnitsPicker";
import { VisibilityToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import { FaCheck } from "react-icons/fa";

interface CustomProgressModalProps {
  onClose: () => void;
  editItem?: CustomProgressItem | null;
}

const THEME_KEYS: ColorThemeKey[] = [
  "emerald",
  "amber",
  "rose",
  "indigo",
  "cyan",
];

export const CustomProgressModal: React.FC<CustomProgressModalProps> = ({
  onClose,
  editItem,
}) => {
  const addItem = useCustomProgressStore((s) => s.addItem);
  const updateItem = useCustomProgressStore((s) => s.updateItem);
  const clearError = useCustomProgressStore((s) => s.clearError);

  const [title, setTitle] = useState(editItem?.title || "");
  const [targetValue, setTargetValue] = useState(
    editItem ? String(editItem.targetValue) : "20"
  );
  const [currentValue, setCurrentValue] = useState(
    editItem ? String(editItem.currentValue) : "0"
  );
  const [unit, setUnit] = useState(editItem?.unit || "Chapters");
  const [unitPosition, setUnitPosition] = useState<"prefix" | "suffix">(
    editItem?.unitPosition || "suffix"
  );
  const [step, setStep] = useState(editItem ? String(editItem.step) : "1");
  const [colorTheme, setColorTheme] = useState<ColorThemeKey>(
    editItem?.colorTheme || "emerald"
  );
  const [publishingType, setPublishingType] = useState<PublishingType>(
    editItem?.publishingType ?? PublishingType.PRIVATE,
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please enter a title (e.g. 'Book Chapters', 'Emergency Fund')");
      return;
    }

    const numTarget = parseFloat(targetValue);
    if (isNaN(numTarget) || numTarget <= 0) {
      setError("Target value must be greater than 0");
      return;
    }

    const numCurrent = parseFloat(currentValue) || 0;
    const parsedStep = parseFloat(step);
    const numStep = parsedStep > 0 ? parsedStep : 1;

    setSubmitting(true);
    let ok: boolean;
    if (editItem) {
      ok = await updateItem(editItem.id, {
        title: cleanTitle,
        targetValue: numTarget,
        currentValue: Math.max(0, numCurrent),
        unit: unit.trim(),
        unitPosition,
        step: numStep,
        colorTheme,
        publishingType,
      });
    } else {
      ok = !!(await addItem({
        title: cleanTitle,
        targetValue: numTarget,
        currentValue: Math.max(0, numCurrent),
        unit: unit.trim(),
        unitPosition,
        step: numStep,
        colorTheme,
        publishingType,
      }));
    }
    setSubmitting(false);

    if (ok) onClose();
    else setError(useCustomProgressStore.getState().error ?? "Failed to save tracker");
  };

  const previewCurrent = parseFloat(currentValue) || 0;
  const previewTarget = parseFloat(targetValue) || 100;
  const previewPct = Math.min(
    100,
    previewTarget > 0 ? (previewCurrent / previewTarget) * 100 : 0
  );
  const activeThemeDef = COLOR_THEMES[colorTheme];

  let previewDisplay = "";
  if (unit === "₹") {
    previewDisplay = `₹${previewCurrent.toLocaleString()} / ₹${previewTarget.toLocaleString()}`;
  } else if (unitPosition === "prefix" && unit) {
    previewDisplay = `${unit}${previewCurrent.toLocaleString()} / ${unit}${previewTarget.toLocaleString()}`;
  } else if (unit) {
    previewDisplay = `${previewCurrent.toLocaleString()} / ${previewTarget.toLocaleString()} ${unit}`;
  } else {
    previewDisplay = `${previewCurrent.toLocaleString()} / ${previewTarget.toLocaleString()}`;
  }

  return (
    <Modal
      onClose={onClose}
      label={editItem ? "Edit Progress Tracker" : "New Progress Tracker"}
      className="max-w-md w-full"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
        <div>
          <h2 className="text-base font-bold text-ui-text">
            {editItem ? "Edit Progress Tracker" : "Create Custom Progress"}
          </h2>
          <p className="text-xs text-ui-text-muted mt-0.5">
            Track book chapters, savings goals, course modules, or any milestone at your own pace.
          </p>
        </div>

        {error && (
          <div className="text-xs text-ui-danger bg-ui-danger/10 border border-ui-danger/30 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-ui-text-muted">
            Card Preview
          </label>
          <div className="relative w-full rounded-xl border border-ui-border bg-ui-surface p-3 flex flex-col gap-1.5 shadow-2xs overflow-hidden">
            {previewPct > 0 && (
              <div
                className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out pointer-events-none ${activeThemeDef.bgTint}`}
                style={{ width: `${previewPct}%` }}
              />
            )}
            <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeThemeDef.dotColor}`}
                />
                <span className="text-xs font-semibold text-ui-text truncate">
                  {title.trim() || "Example: Book Chapters"}
                </span>
              </div>
              <span
                className={`text-xs font-bold tabular-nums shrink-0 ${activeThemeDef.textColor}`}
              >
                {previewPct.toFixed(1)}%
              </span>
            </div>

            <div className="relative z-10 flex items-center gap-2.5">
              <div className="flex-1 bg-ui-surface-overlay/80 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${activeThemeDef.barColor}`}
                  style={{ width: `${previewPct}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-ui-text-muted tabular-nums shrink-0 leading-none">
                {previewDisplay}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-ui-text">
            Tracker Name <span className="text-ui-accent">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Book Chapters: Designing Data Systems"
            className="w-full px-3 py-2 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-ui-text">
              Target Total <span className="text-ui-accent">*</span>
            </label>
            <input
              type="number"
              min="0.1"
              step="any"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              placeholder="e.g. 24"
              className="w-full px-3 py-2 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-ui-text">
              Current Progress
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              placeholder="e.g. 0"
              className="w-full px-3 py-2 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>
        </div>

        <CustomUnitsPicker
          selectedUnit={unit}
          selectedPosition={unitPosition}
          onSelectUnit={(newUnit, newPos) => {
            setUnit(newUnit);
            setUnitPosition(newPos);
          }}
        />

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-ui-text">
            Default Increment Step
          </label>
          <input
            type="number"
            min="0.1"
            step="any"
            value={step}
            onChange={(e) => setStep(e.target.value)}
            placeholder="e.g. 1 (or 5000 for savings)"
            className="w-full px-3 py-2 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
          />
          <span className="text-[10px] text-ui-text-muted">
            The amount added when clicking the quick "+" button on the card.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-ui-text">
            Card Theme
          </label>
          <div className="grid grid-cols-5 gap-2">
            {THEME_KEYS.map((key) => {
              const def = COLOR_THEMES[key];
              const isSelected = colorTheme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColorTheme(key)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-ui-accent ring-2 ring-ui-accent/40 bg-ui-surface-raised shadow-xs"
                      : "border-ui-border hover:border-ui-border-bold bg-ui-surface"
                  }`}
                  title={def.name}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: def.hex }}
                  >
                    {isSelected && <FaCheck size={11} className="text-ui-accent-contrast" />}
                  </div>
                  <span className="text-[10px] font-medium text-ui-text truncate w-full text-center">
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ui-text">Visibility</span>
          <VisibilityToggle value={publishingType} onChange={setPublishingType} />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border mt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={submitting}>
            {editItem ? "Save Changes" : "Create Tracker"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CustomProgressModal;

import React, { useState } from "react";
import { Button } from "@/shared/components/Button";
import { VisibilityToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import type { TargetTypeApi } from "@/core/api/types";
import { getApiError } from "@/core/api/errors";

export interface HabitTargetValues {
  targetValue: number;
  targetType: TargetTypeApi;
  publishingType: PublishingType;
}

interface HabitTargetFormProps {
  initial?: HabitTargetValues;
  unitSuffix: string;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  onSubmit: (values: HabitTargetValues) => Promise<void>;
  onCancel?: () => void;
  autoFocus?: boolean;
}

const fieldClass =
  "w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors";

export const HabitTargetForm: React.FC<HabitTargetFormProps> = ({
  initial,
  unitSuffix,
  submitLabel,
  submitIcon,
  onSubmit,
  onCancel,
  autoFocus = false,
}) => {
  const [targetValue, setTargetValue] = useState(
    initial ? String(initial.targetValue) : "",
  );
  const [targetType, setTargetType] = useState<TargetTypeApi>(
    initial?.targetType ?? "DAILY",
  );
  const [publishingType, setPublishingType] = useState<PublishingType>(
    initial?.publishingType ?? PublishingType.PUBLIC,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const targetMissing = !(Number(targetValue) > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(targetValue);
    if (!(value > 0) || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ targetValue: value, targetType, publishingType });
    } catch (err) {
      setError(getApiError(err, "Failed to save habit"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="habit-target" className="text-sm font-semibold text-ui-text">
            Target{unitSuffix}
          </label>
          <input
            id="habit-target"
            autoFocus={autoFocus}
            type="number"
            required
            min="0"
            step="any"
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value)}
            aria-describedby={targetMissing ? "habit-target-hint" : undefined}
            className={fieldClass}
          />
          {targetMissing && (
            <span id="habit-target-hint" className="text-xs text-ui-text-muted">
              Enter a target above 0 to continue
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="habit-cadence" className="text-sm font-semibold text-ui-text">
            Repeats
          </label>
          <select
            id="habit-cadence"
            value={targetType}
            onChange={(e) => setTargetType(e.target.value as TargetTypeApi)}
            className={fieldClass}
          >
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ui-text">Visibility</span>
        <VisibilityToggle value={publishingType} onChange={setPublishingType} />
      </div>

      {error && <p className="text-xs text-ui-danger">{error}</p>}

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          size={onCancel ? "sm" : "md"}
          fullWidth={!onCancel}
          disabled={targetMissing}
          isLoading={submitting}
          rightIcon={submitIcon}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default HabitTargetForm;

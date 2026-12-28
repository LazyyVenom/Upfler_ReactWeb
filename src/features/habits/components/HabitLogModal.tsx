import { useId, useState } from "react";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { postHabitLog } from "@/features/habits/services/habitLogsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { getApiError } from "@/core/api/errors";
import { profileDateKey } from "@/features/profile/utils/profileDate";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import HabitLogList from "./HabitLogList";

const fieldClass =
  "w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors";

interface HabitLogModalProps {
  habit: UserHabitProgress;
  onClose: () => void;
}

function HabitLogModal({ habit, onClose }: HabitLogModalProps) {
  const isDaily = habit.target_type === "DAILY";
  const fieldId = useId();
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const [value, setValue] = useState(isDaily && habit.value > 0 ? String(habit.value) : "");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const amount = parseFloat(value);
    if (isNaN(amount)) {
      setError("Please enter a valid number.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await postHabitLog({
        template_id: habit.template_id,
        value: amount,
        date: profileDateKey(),
        log_note: note || null,
        mode: isDaily ? "SET" : "INCREMENT",
      });
      announceRewardsAndSyncXp(res.rewards);
      void fetchUserHabit();
      onClose();
    } catch (err) {
      setError(getApiError(err, "Failed to log habit."));
      setSubmitting(false);
    }
  }

  return (
    <Modal onClose={onClose} title={habit.name} className="max-w-md w-full">
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-3 text-left mb-2">
          <div>
            <label htmlFor={`${fieldId}-value`} className="text-sm font-medium text-ui-text-muted mb-1 block">
              {isDaily ? "Value" : "Add"}
              {habit.unit_abbreviation ? ` (${habit.unit_abbreviation})` : ""}
            </label>
            <input
              id={`${fieldId}-value`}
              type="number"
              step="any"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`e.g. ${habit.target_value}`}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor={`${fieldId}-note`} className="text-sm font-medium text-ui-text-muted mb-1 block">
              Note (optional)
            </label>
            <input
              id={`${fieldId}-note`}
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={fieldClass}
            />
          </div>
          {error && <p className="text-xs text-ui-danger">{error}</p>}
          <HabitLogList
            templateId={habit.template_id}
            unitAbbreviation={habit.unit_abbreviation}
            days={1}
          />
        </div>
        <Button type="submit" isLoading={submitting} fullWidth className="mt-2">
          Log
        </Button>
      </form>
    </Modal>
  );
}

export default HabitLogModal;

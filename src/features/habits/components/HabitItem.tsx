import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { IoFlame } from "react-icons/io5";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { postHabitLog } from "@/features/habits/services/habitLogsApi";
import { DarkButton } from "@/shared/components/Button/Buttons";
import Modal from "@/shared/components/Modal/Modal";
import { getApiError } from "@/core/api/errors";

interface HabitItemProps {
  habit: UserHabitProgress;
  isHighlighted?: boolean;
}

function ProgressBar({ value, target }: { value: number; target: number }) {
  const percent = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className="w-full bg-ui-surface rounded-full h-2 my-1 overflow-hidden border border-ui-border">
      <div
        className="h-full rounded-full transition-all duration-300 bg-ui-accent"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function HabitItem({ habit, isHighlighted = false }: HabitItemProps) {
  const percent =
    habit.target_value > 0
      ? Math.min(Math.round((habit.value / habit.target_value) * 100), 100)
      : 0;
  const isComplete = percent >= 100;

  const [showModal, setShowModal] = useState(false);
  const [logValue, setLogValue] = useState("");
  const [logNote, setLogNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const itemRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isHighlighted && itemRef.current) {
      itemRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isHighlighted]);

  async function handleLogHabit() {
    const numValue = parseFloat(logValue);
    if (isNaN(numValue)) {
      setError("Please enter a valid number.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await postHabitLog({
        template_id: habit.template_id,
        value: numValue,
        date: today,
        log_note: logNote,
      });
      setShowModal(false);
      setLogValue("");
      setLogNote("");
    } catch (err) {
      setError(getApiError(err, "Failed to log habit."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {showModal && (
        <Modal onClose={() => setShowModal(false)} label={`Log ${habit.name}`}>
          <h2 className="text-base font-semibold text-ui-text-heading mb-4">
            Log: {habit.name}
          </h2>
          <div className="flex flex-col gap-3 text-left mb-2">
            <div>
              <label className="text-xs font-medium text-ui-text-muted mb-1 block">
                Value ({habit.unit_abbreviation})
              </label>
              <input
                type="number"
                value={logValue}
                onChange={(e) => setLogValue(e.target.value)}
                placeholder={`e.g. ${habit.target_value}`}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ui-text-muted mb-1 block">
                Note (optional)
              </label>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Add a reflection note..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
              />
            </div>
            {error && <p className="text-xs text-ui-danger">{error}</p>}
          </div>
          <DarkButton
            onClick={handleLogHabit}
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? "Logging..." : "Submit Progress"}
          </DarkButton>
        </Modal>
      )}
      <li
        ref={itemRef}
        id={`habit-${habit.template_id}`}
        className={`border rounded-2xl p-4 transition-colors duration-200 flex flex-col gap-2 ${
          isHighlighted
            ? "border-ui-accent ring-1 ring-ui-accent/40 bg-ui-surface"
            : "border-ui-border bg-ui-surface hover:border-ui-border-bold"
        }`}
      >
        {/* Header */}
        <div className="flex flex-row items-center justify-between gap-3">
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <Link
                  to={`/h/${habit.template_id}`}
                  className="font-semibold text-ui-text text-sm leading-tight hover:text-ui-accent transition-colors truncate"
                >
                  {habit.name}
                </Link>
                {habit.streak > 0 && (
                  <span
                    title={`${habit.streak} Day Streak`}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500 leading-none shrink-0"
                  >
                    <IoFlame size={11} />
                    <span>{habit.streak}</span>
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                  isComplete
                    ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                    : "bg-ui-surface-raised border border-ui-border text-ui-text-muted"
                }`}
              >
                {isComplete ? "Done" : `${percent}%`}
              </span>
            </div>

            {/* Progress bar */}
            <div>
              <ProgressBar value={habit.value} target={habit.target_value} />
              <div className="flex justify-between text-[11px] text-ui-text-muted">
                <span>
                  {habit.value} {habit.unit_abbreviation}
                </span>
                <span>
                  {habit.target_value} {habit.unit_abbreviation}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 pl-2">
            <DarkButton
              className="px-3.5 py-1.5 text-xs font-semibold"
              onClick={() => setShowModal(true)}
            >
              Log
            </DarkButton>
          </div>
        </div>
      </li>
    </>
  );
}

export default HabitItem;

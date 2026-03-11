import { useState } from "react";
import { IoFlame } from "react-icons/io5";
import type { UserHabitProgress } from "../../../types/habits";
import { postHabitLog } from "../../../services/postHabitLogs";
import { DarkButton } from "../../UI/Buttons";
import Modal from "../common/Modal";

interface HabitItemProps {
  habit: UserHabitProgress;
}


function ProgressBar({ value, target }: { value: number; target: number }) {
  const percent = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-2 my-1 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-300 ${"bg-zinc-800 dark:bg-zinc-100"}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function HabitItem({ habit }: HabitItemProps) {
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
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to log habit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            Log: {habit.name}
          </h2>
          <div className="flex flex-col gap-3 text-left mb-2">
            <div>
              <label className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 block">
                Value ({habit.unit_abbreviation})
              </label>
              <input
                type="number"
                value={logValue}
                onChange={(e) => setLogValue(e.target.value)}
                placeholder={`e.g. ${habit.target_value}`}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 block">
                Note (optional)
              </label>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Add a note..."
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>
          <DarkButton
            onClick={handleLogHabit}
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? "Logging..." : "Submit"}
          </DarkButton>
        </Modal>
      )}
      <li className="border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 bg-white dark:bg-zinc-800 flex flex-col gap-2">
        {/* Header */}
        <div className="flex flex-row">
          <div className="w-[90%]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-base leading-tight">
                  {habit.name}
                </span>
                {habit.streak > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-full border border-orange-600 dark:border-orange-300 text-orange-600 dark:text-orange-300  leading-none">
                    <IoFlame size={10} />
                    {habit.streak}
                  </span>
                )}
              </div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
                  isComplete
                    ? "bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-200 border dark:border-emerald-200 border-emerald-800"
                    : "bg-zinc-100 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {isComplete ? "Done" : `${percent}%`}
              </span>
            </div>
            {/* Progress bar */}
            <div>
              <ProgressBar value={habit.value} target={habit.target_value} />
              <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  {habit.value} {habit.unit_abbreviation}
                </span>
                <span>
                  {habit.target_value} {habit.unit_abbreviation}
                </span>
              </div>
            </div>
          </div>
          <div className="w-[10%] flex justify-end items-center mx-1">
            <DarkButton
              className="px-2 py-0.5"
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

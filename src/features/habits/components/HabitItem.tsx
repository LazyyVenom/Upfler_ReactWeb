import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import { FaTrash, FaShareAlt, FaCheck, FaEdit } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { postHabitLog } from "@/features/habits/services/habitLogsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { ProgressCapsule } from "@/shared/components/Progress";
import { StoryProgressRing } from "./StoryProgressRing";
import { getHabitIconComponent } from "../utils/habitIconHelper";
import { getApiError } from "@/core/api/errors";
import { localDateKey } from "@/shared/utils/date";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import { formatAmount } from "@/shared/utils/number";
import { PublishingType } from "@/shared/types/publishing_types";
import HabitTargetForm, { type HabitTargetValues } from "./HabitTargetForm";
import HabitLogList from "./HabitLogList";

interface HabitItemProps {
  habit: UserHabitProgress;
  isHighlighted?: boolean;
}

function HabitItem({ habit, isHighlighted = false }: HabitItemProps) {
  const HabitIcon = getHabitIconComponent(habit.name);
  const percent =
    habit.target_value > 0
      ? Math.min(Math.round((habit.value / habit.target_value) * 100), 100)
      : 0;
  const isComplete = percent >= 100;
  const isDaily = habit.target_type === "DAILY";

  const [showModal, setShowModal] = useState(false);
  const [logValue, setLogValue] = useState("");
  const [logNote, setLogNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const removeHabit = useUserHabitDataStore((s) => s.removeHabit);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const saveHabit = useUserHabitDataStore((s) => s.saveHabit);
  const [showEditModal, setShowEditModal] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isHighlighted && itemRef.current) {
      itemRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isHighlighted]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [menuOpen]);

  function openLogModal() {
    setLogValue(isDaily ? String(habit.value) : "");
    setShowModal(true);
  }

  async function handleLogHabit() {
    const numValue = parseFloat(logValue);
    if (isNaN(numValue)) {
      setError("Please enter a valid number.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await postHabitLog({
        template_id: habit.template_id,
        value: numValue,
        date: localDateKey(),
        log_note: logNote || null,
        mode: isDaily ? "SET" : "INCREMENT",
      });
      announceRewardsAndSyncXp(res.rewards);
      void fetchUserHabit();

      setShowModal(false);
      setLogValue("");
      setLogNote("");
    } catch (err) {
      setError(getApiError(err, "Failed to log habit."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove() {
    try {
      setIsRemoving(true);
      setRemoveError(null);
      await removeHabit(habit.template_id);
      setShowRemoveModal(false);
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : "Failed to remove habit");
    } finally {
      setIsRemoving(false);
    }
  }

  async function handleEdit(values: HabitTargetValues) {
    await saveHabit({
      template_id: habit.template_id,
      target_value: values.targetValue,
      target_type: values.targetType,
      publishing_type: values.publishingType,
    });
    setShowEditModal(false);
  }

  const handleShare = () => {
    const url = `${window.location.origin}/h/${habit.template_id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setMenuOpen(false);
      }, 1500);
    }
  };

  return (
    <>
      {showRemoveModal && (
        <Modal
          onClose={() => setShowRemoveModal(false)}
          label={`Remove ${habit.name}`}
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3 text-ui-danger">
              <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 shrink-0">
                <FaTrash size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ui-text-heading">
                  Remove {habit.name}?
                </h3>
                <p className="text-xs text-ui-text-muted">
                  Stop tracking this habit in your routine
                </p>
              </div>
            </div>
            <p className="text-sm text-ui-text leading-relaxed">
              Are you sure you want to remove <span className="font-semibold text-ui-text-heading">{habit.name}</span> from your daily habits? Your streak and tracking for this habit will be removed.
            </p>
            {removeError && (
              <p className="text-xs text-ui-danger">{removeError}</p>
            )}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowRemoveModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={isRemoving}
                onClick={handleRemove}
              >
                Remove Habit
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showEditModal && (
        <Modal
          onClose={() => setShowEditModal(false)}
          label={`Edit ${habit.name}`}
          className="max-w-lg w-full text-left"
        >
          <h2 className="text-base font-semibold text-ui-text-heading mb-4 pr-6">
            Edit: {habit.name}
          </h2>
          <HabitTargetForm
            initial={{
              targetValue: habit.target_value,
              targetType: habit.target_type,
              publishingType: habit.publishing_type ?? PublishingType.PRIVATE,
            }}
            unitSuffix={habit.unit_abbreviation ? ` (${habit.unit_abbreviation})` : ""}
            submitLabel="Save"
            onSubmit={handleEdit}
            onCancel={() => setShowEditModal(false)}
          />
        </Modal>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)} label={`Log ${habit.name}`}>
          <h2 className="text-base font-semibold text-ui-text-heading mb-4">
            Log: {habit.name}
          </h2>
          <div className="flex flex-col gap-3 text-left mb-2">
            <div>
              <label className="text-sm font-medium text-ui-text-muted mb-1 block">
                {isDaily ? "Value" : "Add"} ({habit.unit_abbreviation})
              </label>
              <input
                type="number"
                value={logValue}
                onChange={(e) => setLogValue(e.target.value)}
                placeholder={`e.g. ${habit.target_value}`}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ui-text-muted mb-1 block">
                Note (optional)
              </label>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Add a reflection note..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
              />
            </div>
            {error && <p className="text-xs text-ui-danger">{error}</p>}
            <HabitLogList
              templateId={habit.template_id}
              unitAbbreviation={habit.unit_abbreviation}
              days={1}
            />
          </div>
          <Button
            onClick={handleLogHabit}
            isLoading={submitting}
            fullWidth
            className="mt-2"
          >
            Submit Progress
          </Button>
        </Modal>
      )}
      <li
        ref={itemRef}
        id={`habit-${habit.template_id}`}
        className={`w-full rounded-xl border transition-all duration-200 group shadow-2xs px-3.5 py-2.5 flex items-center justify-between gap-4 ${
          isHighlighted
            ? "border-ui-accent/50 bg-ui-accent/[0.04] ring-1 ring-ui-accent/30"
            : isComplete
            ? "border-ui-border/60 bg-ui-surface/40 hover:border-ui-border-bold"
            : "border-ui-border/70 bg-ui-surface/60 hover:bg-ui-hover/60 hover:border-ui-border-bold"
        }`}
      >
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <StoryProgressRing
            percent={percent}
            size="md"
            isComplete={isComplete}
            onClick={openLogModal}
            title="Click to log habit progress"
            icon={
              <HabitIcon
                size={14}
                className={
                  isComplete || percent > 0
                    ? "text-ui-accent"
                    : "text-ui-text-muted group-hover:text-ui-accent"
                }
              />
            }
          />

          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <Link
                to={`/h/${habit.template_id}`}
                className="font-semibold text-xs sm:text-sm leading-snug transition-colors truncate text-ui-text hover:text-ui-accent group-hover:text-ui-accent"
                title={habit.name}
              >
                {habit.name}
              </Link>
              {habit.streak !== undefined && habit.streak !== null && habit.streak > 0 && (
                <StreakBadge streak={habit.streak} size="xs" />
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex-1">
                <ProgressCapsule
                  value={habit.value}
                  max={habit.target_value}
                  size="xs"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-medium tabular-nums leading-none">
                <span className="text-ui-text-muted">
                  <span className="font-semibold text-ui-text text-xs">{formatAmount(habit.value)}</span>
                  /{formatAmount(habit.target_value)} {habit.unit_abbreviation}
                </span>
                {isComplete && (
                  <FaCheck
                    size={9}
                    className="text-ui-accent shrink-0"
                    title="Goal reached today!"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5">
          <Button
            size="xs"
            variant="secondary"
            onClick={openLogModal}
            className="font-medium text-xs px-3 py-1.5"
          >
            Log
          </Button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              title="Habit options"
              aria-label="Habit options"
              aria-expanded={menuOpen}
              className={`p-1.5 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-lg transition-colors cursor-pointer ${
                menuOpen ? "bg-ui-hover text-ui-text" : ""
              }`}
            >
              <IoEllipsisVertical size={15} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-30 w-44 rounded-xl border border-ui-border bg-ui-surface p-1 shadow-lg flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-lg text-ui-text hover:bg-ui-hover transition-colors cursor-pointer text-left"
                >
                  {copied ? (
                    <>
                      <FaCheck size={11} className="text-ui-success shrink-0" />
                      <span className="text-ui-success font-semibold">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <FaShareAlt size={11} className="text-ui-text-muted shrink-0" />
                      <span>Share Habit</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowEditModal(true);
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-lg text-ui-text hover:bg-ui-hover transition-colors cursor-pointer text-left"
                >
                  <FaEdit size={11} className="text-ui-text-muted shrink-0" />
                  <span>Edit Habit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowRemoveModal(true);
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-lg text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer text-left"
                >
                  <FaTrash size={11} className="shrink-0" />
                  <span>Delete Habit</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </li>
    </>
  );
}

export default HabitItem;

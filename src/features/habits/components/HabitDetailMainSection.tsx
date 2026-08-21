import React, { useState } from "react";
import type { HabitTemplateDetails } from "../services/habitsApi";
import { useUserHabitDataStore } from "../store/userHabitProgressStore";
import { DarkButton } from "@/shared/components/Button/Buttons";
import Modal from "@/shared/components/Modal/Modal";
import { PublishingType } from "@/shared/types/publishing_types";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import {
  FaLeaf,
  FaCheckCircle,
  FaPlus,
  FaCalendarCheck,
  FaLayerGroup,
  FaRuler,
  FaShieldAlt,
  FaArrowRight,
  FaTrash,
  FaChartBar,
} from "react-icons/fa";
import { fetchHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import HabitHeatmapCalendar from "@/features/analytics/components/HabitHeatmapCalendar";

interface HabitDetailMainSectionProps {
  template: HabitTemplateDetails;
  onAdopt: (targetValue: number, targetType: string, publishingType: PublishingType) => Promise<void>;
  onLogProgress?: (value: number) => Promise<void>;
  onRemove?: () => Promise<void>;
}

export const HabitDetailMainSection: React.FC<HabitDetailMainSectionProps> = ({
  template,
  onAdopt,
  onLogProgress,
  onRemove,
}) => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const removeHabitFromStore = useUserHabitDataStore((s) => s.removeHabit);
  const activeUserHabit = userHabits.find((h) => h.template_id === template.id);

  // Form states for adopting
  const [targetValue, setTargetValue] = useState<string>("30");
  const [targetType, setTargetType] = useState<string>("DAILY");
  const [publishingType, setPublishingType] = useState<PublishingType>(PublishingType.PUBLIC);
  const [isAdopting, setIsAdopting] = useState(false);
  const [adoptSuccess, setAdoptSuccess] = useState(false);

  // Quick log state
  const [logValue, setLogValue] = useState<string>("");
  const [isLogging, setIsLogging] = useState(false);

  // Remove habit modal state
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  // Habit analytics stats for active habit
  const [habitStats, setHabitStats] = useState<HabitStatsResponse | null>(null);

  React.useEffect(() => {
    if (!activeUserHabit || !template.id) return;
    fetchHabitStats(template.id)
      .then((data) => setHabitStats(data))
      .catch(() => setHabitStats(null));
  }, [activeUserHabit, template.id]);

  const handleAdoptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetValue || isAdopting) return;
    try {
      setIsAdopting(true);
      await onAdopt(Number(targetValue), targetType, publishingType);
      setAdoptSuccess(true);
    } finally {
      setIsAdopting(false);
    }
  };

  const handleQuickLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logValue || isLogging || !onLogProgress) return;
    try {
      setIsLogging(true);
      await onLogProgress(Number(logValue));
      setLogValue("");
    } finally {
      setIsLogging(false);
    }
  };

  const handleRemoveHabit = async () => {
    try {
      setIsRemoving(true);
      setRemoveError(null);
      if (onRemove) {
        await onRemove();
      } else {
        await removeHabitFromStore(template.id);
      }
      setShowRemoveModal(false);
      setAdoptSuccess(false);
    } catch (err: unknown) {
      setRemoveError(err instanceof Error ? err.message : "Failed to remove habit");
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 h-full rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-8 overflow-y-auto shadow-2xs flex flex-col gap-6">
      {/* Remove Confirmation Modal */}
      {showRemoveModal && (
        <Modal
          onClose={() => setShowRemoveModal(false)}
          label="Remove Habit Confirmation"
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3 text-ui-danger">
              <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 shrink-0">
                <FaTrash size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ui-text-heading">
                  Remove {template.name}?
                </h3>
                <p className="text-xs text-ui-text-muted">
                  Remove this habit from your daily routine
                </p>
              </div>
            </div>

            <p className="text-sm text-ui-text leading-relaxed">
              Are you sure you want to remove <span className="font-semibold text-ui-text-heading">{template.name}</span> from your tracked routine? This will stop tracking progress and reset your streak.
            </p>

            {removeError && (
              <p className="text-xs text-ui-danger">{removeError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border">
              <button
                type="button"
                onClick={() => setShowRemoveModal(false)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-ui-border hover:bg-ui-hover text-ui-text transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRemoving}
                onClick={handleRemoveHabit}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-ui-danger text-white hover:bg-ui-danger/90 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isRemoving ? "Removing..." : "Remove Habit"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Habit Hero Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-ui-border">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 border-ui-border bg-ui-surface-raised flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
            {template.icon_url ? (
              <img
                src={template.icon_url}
                alt={template.name}
                className="w-10 h-10 object-contain"
              />
            ) : (
              <FaLeaf className="text-ui-accent text-2xl" />
            )}
          </div>

          <div className="flex flex-col min-w-0 flex-1 gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-ui-accent/10 text-ui-accent uppercase tracking-wider">
                {template.category_name}
              </span>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-ui-surface-raised border border-ui-border text-ui-text-muted">
                {template.habit_type} Habit
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-ui-text-heading truncate">
              {template.name}
            </h1>

            <p className="text-sm text-ui-text-muted">
              Measured in <span className="text-ui-text font-semibold">{template.unit_name}</span> ({template.unit_abbreviation})
            </p>
          </div>
        </div>

        {/* Status indicator & Remove button */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {activeUserHabit ? (
            <>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-semibold">
                <FaCheckCircle size={13} />
                <span>Active in your routine</span>
              </div>
              <button
                type="button"
                onClick={() => setShowRemoveModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-ui-danger/30 bg-ui-danger/10 hover:bg-ui-danger hover:text-white text-ui-danger text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                title="Remove habit from your routine"
              >
                <FaTrash size={11} />
                <span>Remove Habit</span>
              </button>
            </>
          ) : (
            <span className="text-xs text-ui-text-muted">
              Available to adopt
            </span>
          )}
        </div>
      </div>

      {/* Active Habit Stats & Logging (if user already has this habit) */}
      {activeUserHabit && (
        <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text-heading flex items-center gap-2">
              <FaCalendarCheck className="text-ui-accent text-base" />
              <span>Your Current Progress</span>
            </h2>
            <StreakBadge streak={activeUserHabit.streak} />
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between text-xs font-medium">
              <span className="text-ui-text-muted">
                Today: <span className="font-bold text-sm text-ui-text">{activeUserHabit.value ?? 0}</span> / {activeUserHabit.target_value} {template.unit_abbreviation}
              </span>
              <span className="font-bold text-sm text-ui-text">
                {Math.min(100, Math.round(((activeUserHabit.value ?? 0) / (activeUserHabit.target_value || 1)) * 100))}%
              </span>
            </div>
            <div className="w-full bg-ui-surface rounded-full h-2.5 overflow-hidden border border-ui-border">
              <div
                className="bg-ui-accent h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round(((activeUserHabit.value ?? 0) / (activeUserHabit.target_value || 1)) * 100))}%`,
                }}
              />
            </div>
          </div>

          {/* Quick Log Input */}
          {onLogProgress && (
            <form onSubmit={handleQuickLog} className="flex items-center gap-2 pt-2 border-t border-ui-border">
              <input
                type="number"
                step="any"
                min="0"
                placeholder={`Log ${template.unit_abbreviation} completed today...`}
                value={logValue}
                onChange={(e) => setLogValue(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text placeholder:text-ui-text-muted focus:outline-hidden focus:border-ui-accent transition-colors"
              />
              <DarkButton type="submit" disabled={!logValue || isLogging} className="px-4 py-2.5 text-sm font-semibold">
                {isLogging ? "Logging..." : "Log Progress"}
              </DarkButton>
            </form>
          )}
        </div>
      )}

      {/* Habit Activity & Heatmap History (if active habit) */}
      {activeUserHabit && habitStats && (
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text-heading flex items-center gap-2">
              <FaChartBar className="text-ui-accent text-base" />
              <span>Activity & Consistency History</span>
            </h2>
          </div>
          <HabitHeatmapCalendar
            stats={habitStats}
            unitAbbreviation={template.unit_abbreviation}
          />
        </div>
      )}

      {/* Habit Setup / Adoption Form (if user does not have this habit yet) */}
      {!activeUserHabit && (
        <div className="flex flex-col gap-5 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-ui-text-heading flex items-center gap-2">
              <FaPlus className="text-ui-accent text-sm" />
              <span>Adopt this Habit</span>
            </h2>
            <p className="text-sm text-ui-text-muted">
              Configure your personal target and add this habit to your daily tracking dashboard.
            </p>
          </div>

          {adoptSuccess ? (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-sm font-semibold flex items-center gap-2">
              <FaCheckCircle size={15} />
              <span>Habit successfully added to your active routine!</span>
            </div>
          ) : (
            <form onSubmit={handleAdoptSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Target Value */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-ui-text-heading">
                    Target Goal ({template.unit_abbreviation})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  />
                </div>

                {/* Target Frequency */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-ui-text-heading">
                    Cadence / Frequency
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  >
                    <option value="DAILY">Daily Routine</option>
                    <option value="WEEKLY">Weekly Target</option>
                    <option value="MONTHLY">Monthly Goal</option>
                  </select>
                </div>
              </div>

              {/* Visibility Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-ui-text-heading">
                  Privacy & Visibility
                </label>
                <div className="flex gap-2">
                  {[
                    { type: PublishingType.PUBLIC, label: "Public" },
                    { type: PublishingType.FRIENDS, label: "Friends Only" },
                    { type: PublishingType.PRIVATE, label: "Private" },
                  ].map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setPublishingType(item.type)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                        publishingType === item.type
                          ? "bg-ui-bold text-ui-text-inverse border-ui-bold font-semibold shadow-2xs"
                          : "bg-ui-surface border-ui-border text-ui-text hover:bg-ui-hover"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <DarkButton type="submit" disabled={isAdopting} className="w-full py-2.5 text-sm font-semibold flex items-center justify-center gap-2">
                  <span>{isAdopting ? "Adding..." : "Add to My Habits"}</span>
                  <FaArrowRight size={12} />
                </DarkButton>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Habit Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-1">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs">
            <FaLayerGroup className="text-ui-accent" />
            <span>Category</span>
          </div>
          <span className="text-sm font-semibold text-ui-text truncate">
            {template.category_name}
          </span>
        </div>

        <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-1">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs">
            <FaRuler className="text-ui-accent" />
            <span>Unit of Measure</span>
          </div>
          <span className="text-sm font-semibold text-ui-text truncate">
            {template.unit_name} ({template.unit_abbreviation})
          </span>
        </div>

        <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-1">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs">
            <FaShieldAlt className="text-ui-accent" />
            <span>Habit Type</span>
          </div>
          <span className="text-sm font-semibold text-ui-text truncate">
            {template.habit_type}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HabitDetailMainSection;

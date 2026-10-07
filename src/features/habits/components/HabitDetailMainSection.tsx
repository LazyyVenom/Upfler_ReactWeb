import React, { useState } from "react";
import type { HabitTemplateDetails } from "../services/habitsApi";
import { useUserHabitDataStore } from "../store/userHabitProgressStore";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { PublishingType } from "@/shared/types/publishing_types";
import type { TargetTypeApi } from "@/core/api/types";
import { getApiError } from "@/core/api/errors";
import { StreakBadge, Badge } from "@/shared/components/Badge";
import { ProgressCapsule } from "@/shared/components/Progress";
import { SegmentedToggle } from "@/shared/components/Tabs";
import {
  FaLeaf,
  FaCheck,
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
import { formatAmount } from "@/shared/utils/number";
import TemplateBookmarkButton from "@/features/social/components/TemplateBookmarkButton";

interface HabitDetailMainSectionProps {
  template: HabitTemplateDetails;
  canAdopt: boolean;
  onAdopt: (
    targetValue: number,
    targetType: TargetTypeApi,
    publishingType: PublishingType,
  ) => Promise<void>;
}

export const HabitDetailMainSection: React.FC<HabitDetailMainSectionProps> = ({
  template,
  canAdopt,
  onAdopt,
}) => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const removeHabitFromStore = useUserHabitDataStore((s) => s.removeHabit);
  const activeUserHabit = userHabits.find((h) => h.template_id === template.id);
  const unitSuffix = template.unit_abbreviation ? ` (${template.unit_abbreviation})` : "";

  const [targetValue, setTargetValue] = useState<string>("30");
  const [targetType, setTargetType] = useState<TargetTypeApi>("DAILY");
  const [publishingType, setPublishingType] = useState<PublishingType>(PublishingType.PUBLIC);
  const [isAdopting, setIsAdopting] = useState(false);
  const [adoptSuccess, setAdoptSuccess] = useState(false);
  const [adoptError, setAdoptError] = useState<string | null>(null);

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const [habitStats, setHabitStats] = useState<HabitStatsResponse | null>(null);

  React.useEffect(() => {
    if (!activeUserHabit || !template.id) return;
    let isCancelled = false;
    fetchHabitStats(template.id)
      .then((data) => {
        if (!isCancelled) setHabitStats(data);
      })
      .catch(() => {
        if (!isCancelled) setHabitStats(null);
      });
    return () => {
      isCancelled = true;
    };
  }, [activeUserHabit, template.id]);

  const handleAdoptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(targetValue);
    if (!(value > 0) || isAdopting) return;
    try {
      setIsAdopting(true);
      setAdoptError(null);
      await onAdopt(value, targetType, publishingType);
      setAdoptSuccess(true);
    } catch (err) {
      setAdoptError(getApiError(err, "Failed to add habit"));
    } finally {
      setIsAdopting(false);
    }
  };

  const handleRemoveHabit = async () => {
    try {
      setIsRemoving(true);
      setRemoveError(null);
      await removeHabitFromStore(template.id);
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
                onClick={handleRemoveHabit}
              >
                Remove Habit
              </Button>
            </div>
          </div>
        </Modal>
      )}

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
              <Badge variant="accent-subtle" size="sm" className="uppercase tracking-wider">
                {template.category_name}
              </Badge>
              <Badge variant="default" size="sm">
                {template.habit_type} Habit
              </Badge>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-ui-text-heading truncate">
              {template.name}
            </h1>

            <p className="text-sm text-ui-text-muted">
              Measured in <span className="text-ui-text font-semibold">{template.unit_name}</span>{unitSuffix}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <TemplateBookmarkButton templateId={template.id} />
          {activeUserHabit ? (
            <>
              <Badge variant="success" size="md" icon={<FaCheckCircle size={13} />} className="rounded-xl">
                Active in your routine
              </Badge>
              <Button
                type="button"
                variant="danger"
                size="xs"
                leftIcon={<FaTrash size={11} />}
                onClick={() => setShowRemoveModal(true)}
                title="Remove habit from your routine"
              >
                Remove Habit
              </Button>
            </>
          ) : (
            <span className="text-xs text-ui-text-muted">
              Available to adopt
            </span>
          )}
        </div>
      </div>

      {activeUserHabit && (
        <div className="flex flex-col gap-4 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text-heading flex items-center gap-2">
              <FaCalendarCheck className="text-ui-accent text-base" />
              <span>Your Current Progress</span>
            </h2>
            <StreakBadge streak={activeUserHabit.streak} size="xs" />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between text-xs font-medium">
              <span className="text-ui-text-muted">
                Today: <span className="font-bold text-sm text-ui-text">{formatAmount(activeUserHabit.value ?? 0)}</span> / {formatAmount(activeUserHabit.target_value)} {template.unit_abbreviation ?? ""}
              </span>
              {(activeUserHabit.value ?? 0) >= activeUserHabit.target_value && (
                <FaCheck
                  size={12}
                  className="text-ui-accent shrink-0"
                  title="Goal reached today!"
                />
              )}
            </div>
            <ProgressCapsule
              value={activeUserHabit.value ?? 0}
              max={activeUserHabit.target_value}
              size="sm"
            />
          </div>

        </div>
      )}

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
            unitAbbreviation={template.unit_abbreviation ?? undefined}
          />
        </div>
      )}

      {canAdopt && !activeUserHabit && (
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
            <div className="p-4 rounded-xl border border-ui-success/30 bg-ui-success/10 text-ui-success text-sm font-semibold flex items-center gap-2">
              <FaCheckCircle size={15} />
              <span>Habit successfully added to your active routine!</span>
            </div>
          ) : (
            <form onSubmit={handleAdoptSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-ui-text-heading">
                    Target Goal{unitSuffix}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="any"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-ui-text-heading">
                    Cadence / Frequency
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as TargetTypeApi)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  >
                    <option value="DAILY">Daily Routine</option>
                    <option value="WEEKLY">Weekly Target</option>
                    <option value="MONTHLY">Monthly Goal</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-ui-text-heading">
                  Privacy & Visibility
                </label>
                <SegmentedToggle
                  options={[
                    { key: PublishingType.PUBLIC, label: "Public" },
                    { key: PublishingType.FRIENDS, label: "Friends Only" },
                    { key: PublishingType.PRIVATE, label: "Private" },
                  ]}
                  activeKey={publishingType}
                  onChange={setPublishingType}
                  size="sm"
                />
              </div>

              {adoptError && (
                <p className="text-xs text-ui-danger">{adoptError}</p>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={!(Number(targetValue) > 0)}
                  fullWidth
                  isLoading={isAdopting}
                  rightIcon={<FaArrowRight size={12} />}
                >
                  Add to My Habits
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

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
            {template.unit_name}{unitSuffix}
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

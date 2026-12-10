import React, { useState } from "react";
import { track } from "@/lib/analytics";
import type { HabitTemplateDetails } from "../services/habitsApi";
import { useUserHabitDataStore } from "../store/userHabitProgressStore";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { PublishingType } from "@/shared/types/publishing_types";
import { StreakBadge, Badge } from "@/shared/components/Badge";
import { ProgressCapsule } from "@/shared/components/Progress";
import HabitTargetForm, { type HabitTargetValues } from "./HabitTargetForm";
import HabitLogList from "./HabitLogList";
import {
  FaCheck,
  FaCheckCircle,
  FaPlus,
  FaCalendarCheck,
  FaLayerGroup,
  FaRuler,
  FaShieldAlt,
  FaArrowRight,
  FaMinusCircle,
  FaChartBar,
  FaEdit,
  FaHistory,
} from "react-icons/fa";
import { fetchHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import HabitHeatmapCalendar from "@/features/analytics/components/HabitHeatmapCalendar";
import { formatAmount } from "@/shared/utils/number";
import TemplateBookmarkButton from "@/features/social/components/TemplateBookmarkButton";
import { HabitIcon } from "./HabitIcon";
import HabitTemplateOwnerActions from "./HabitTemplateOwnerActions";
import type { TargetTypeApi } from "@/core/api/types";
import { JoinCta } from "@/features/auth/components/AuthLinks";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { unitLabel } from "@/shared/utils/plural";

const PERIOD_LABELS: Record<TargetTypeApi, string> = {
  DAILY: "Today",
  WEEKLY: "This week",
  MONTHLY: "This month",
};

interface HabitDetailMainSectionProps {
  template: HabitTemplateDetails;
  canAdopt: boolean;
  isLoggedIn: boolean;
  onTemplateUpdated?: (template: HabitTemplateDetails) => void;
  onTemplateDeleted?: () => void;
}

export const HabitDetailMainSection: React.FC<HabitDetailMainSectionProps> = ({
  template,
  canAdopt,
  isLoggedIn,
  onTemplateUpdated,
  onTemplateDeleted,
}) => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const removeHabitFromStore = useUserHabitDataStore((s) => s.removeHabit);
  const saveHabit = useUserHabitDataStore((s) => s.saveHabit);
  const activeUserHabit = userHabits.find((h) => h.template_id === template.id);
  const unitSuffix = template.unit_abbreviation ? ` (${template.unit_abbreviation})` : "";

  const [isEditing, setIsEditing] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const [habitStats, setHabitStats] = useState<HabitStatsResponse | null>(null);
  const [statsFailure, setStatsFailure] = useState<FailureKind | null>(null);
  const [statsAttempt, setStatsAttempt] = useState(0);

  React.useEffect(() => {
    if (!activeUserHabit || !template.id) return;
    let isCancelled = false;
    fetchHabitStats(template.id)
      .then((data) => {
        if (isCancelled) return;
        setHabitStats(data);
        setStatsFailure(null);
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        setHabitStats(null);
        setStatsFailure(failureKindFromError(err));
      });
    return () => {
      isCancelled = true;
    };
  }, [activeUserHabit, template.id, statsAttempt]);

  const submitTarget = (values: HabitTargetValues) =>
    saveHabit({
      template_id: template.id,
      target_value: values.targetValue,
      target_type: values.targetType,
      publishing_type: values.publishingType,
    });

  const handleAdopt = async (values: HabitTargetValues) => {
    await submitTarget(values);
    track("habit_adopted", { template_id: template.id, source: "detail" });
  };

  const handleEdit = async (values: HabitTargetValues) => {
    await submitTarget(values);
    setIsEditing(false);
  };

  const handleRemoveHabit = async () => {
    try {
      setIsRemoving(true);
      setRemoveError(null);
      await removeHabitFromStore(template.id);
      setShowRemoveModal(false);
    } catch (err: unknown) {
      setRemoveError(err instanceof Error ? err.message : "Failed to remove habit");
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="w-full lg:flex-1 min-w-0 lg:h-full px-4 pt-4 pb-6 sm:px-6 lg:p-8 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface lg:overflow-y-auto lg:shadow-2xs flex flex-col gap-6">
      {showRemoveModal && (
        <Modal
          onClose={() => setShowRemoveModal(false)}
          title={`Remove ${template.name} from your habits?`}
          description="Stop tracking this habit. The template stays available."
          icon={
            <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 text-ui-danger">
              <FaMinusCircle size={18} />
            </div>
          }
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <p className="text-sm text-ui-text leading-relaxed">
              Remove <span className="font-semibold text-ui-text">{template.name}</span> from your habits? Its logs and streak will be deleted. The template itself is not deleted, so you can add it again later.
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
                Remove from my habits
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-ui-border">
        <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto sm:flex-1">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 border-ui-border bg-ui-surface-raised flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
            <HabitIcon
              name={template.name}
              category={template.category_name}
              className="text-ui-text-secondary text-2xl"
            />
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

            <h1 className="text-xl sm:text-2xl font-bold text-ui-text truncate">
              {template.name}
            </h1>

            <p className="text-sm text-ui-text-muted">
              Measured in <span className="text-ui-text font-semibold">{template.unit_name}</span>{unitSuffix}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {isLoggedIn && <TemplateBookmarkButton templateId={template.id} />}
          {activeUserHabit ? (
            <>
              <Badge variant="success" size="md" icon={<FaCheckCircle size={13} />} className="rounded-xl">
                Active in your routine
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="xs"
                leftIcon={<FaEdit size={11} />}
                onClick={() => setIsEditing((v) => !v)}
                isActive={isEditing}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                leftIcon={<FaMinusCircle size={11} />}
                onClick={() => setShowRemoveModal(true)}
                title="Remove from my habits"
              >
                Remove from my habits
              </Button>
            </>
          ) : (
            <span className="text-xs text-ui-text-muted">
              Available to adopt
            </span>
          )}
        </div>
      </div>

      {template.is_owner && (
        <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3 rounded-2xl border border-ui-border bg-ui-surface-raised">
          <span className="text-xs text-ui-text-muted">
            You created this template. Changes apply to the template itself.
          </span>
          <div className="flex items-center gap-2">
            <HabitTemplateOwnerActions
              template={template}
              onUpdated={onTemplateUpdated}
              onDeleted={onTemplateDeleted}
            />
          </div>
        </div>
      )}

      {activeUserHabit && (
        <div className="flex flex-col gap-4 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
              <FaCalendarCheck className="text-ui-accent text-base" />
              <span>Your Current Progress</span>
            </h2>
            <StreakBadge streak={activeUserHabit.streak} size="xs" period={activeUserHabit.target_type} />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between text-xs font-medium">
              <span className="text-ui-text-muted">
                {PERIOD_LABELS[activeUserHabit.target_type]}: <span className="font-bold text-sm text-ui-text">{formatAmount(activeUserHabit.value ?? 0)}</span> / {formatAmount(activeUserHabit.target_value)} {unitLabel(activeUserHabit.target_value, template.unit_abbreviation)}
              </span>
              {(activeUserHabit.value ?? 0) >= activeUserHabit.target_value && (
                <FaCheck
                  size={12}
                  className="text-ui-accent shrink-0"
                  title="Goal reached"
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

      {activeUserHabit && isEditing && (
        <div className="flex flex-col gap-4 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
            <FaEdit className="text-ui-accent text-sm" />
            <span>Edit Habit</span>
          </h2>
          <HabitTargetForm
            initial={{
              targetValue: activeUserHabit.target_value,
              targetType: activeUserHabit.target_type,
              publishingType: activeUserHabit.publishing_type ?? PublishingType.PRIVATE,
            }}
            unitSuffix={unitSuffix}
            submitLabel="Save"
            onSubmit={handleEdit}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      )}

      {activeUserHabit && (
        <div className="flex flex-col gap-3 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
            <FaHistory className="text-ui-accent text-base" />
            <span>Recent Logs</span>
          </h2>
          <HabitLogList
            templateId={template.id}
            unitAbbreviation={template.unit_abbreviation}
            days={30}
          />
        </div>
      )}

      {activeUserHabit && habitStats && (
        <div className="flex flex-col gap-3 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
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

      {activeUserHabit && statsFailure && (
        <FailureInline
          compact
          bordered
          kind={statsFailure}
          onRetry={() => setStatsAttempt((n) => n + 1)}
        />
      )}

      {!isLoggedIn && (
        <JoinCta title={`Sign in to add ${template.name} to your habits`} />
      )}

      {canAdopt && !activeUserHabit && (
        <div className="flex flex-col gap-5 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
              <FaPlus className="text-ui-accent text-sm" />
              <span>Adopt this Habit</span>
            </h2>
            <p className="text-sm text-ui-text-muted">
              Configure your personal target and add this habit to your daily tracking dashboard.
            </p>
          </div>

          <HabitTargetForm
            unitSuffix={unitSuffix}
            submitLabel="Add to My Habits"
            submitIcon={<FaArrowRight size={12} />}
            onSubmit={handleAdopt}
          />
        </div>
      )}

      <div className="flex flex-col rounded-2xl bg-ui-surface-raised divide-y divide-ui-border/60 lg:grid lg:grid-cols-3 lg:gap-3 lg:rounded-none lg:bg-transparent lg:divide-y-0">
        <div className="px-4 py-3 flex items-center justify-between gap-3 min-w-0 lg:p-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface-raised">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs shrink-0">
            <FaLayerGroup className="text-ui-accent" />
            <span>Category</span>
          </div>
          <span className="text-sm font-semibold text-ui-text truncate">
            {template.category_name}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-3 min-w-0 lg:p-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface-raised">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs shrink-0">
            <FaRuler className="text-ui-accent" />
            <span>Unit of Measure</span>
          </div>
          <span className="text-sm font-semibold text-ui-text truncate">
            {template.unit_name}{unitSuffix}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-3 min-w-0 lg:p-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1 lg:rounded-xl lg:border lg:border-ui-border lg:bg-ui-surface-raised">
          <div className="flex items-center gap-2 text-ui-text-muted text-xs shrink-0">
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

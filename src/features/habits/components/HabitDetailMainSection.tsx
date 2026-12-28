import React, { useState } from "react";
import { useLocation } from "react-router-dom";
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
import HabitLogModal from "./HabitLogModal";
import {
  FaCheck,
  FaPlus,
  FaCalendarCheck,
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
import NearHabitLink from "@/features/near/components/NearHabitLink";
import HabitTemplateOwnerActions from "./HabitTemplateOwnerActions";
import ActionMenu, { type ActionMenuItem } from "@/shared/components/ActionMenu/ActionMenu";
import type { TargetTypeApi } from "@/core/api/types";
import { JoinCta } from "@/features/auth/components/AuthLinks";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { unitLabel } from "@/shared/utils/plural";
import { habitTypeLabel, unitDisplay } from "../utils/habitLabels";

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
  const unitText = unitDisplay(template.unit_name, template.unit_abbreviation);
  const typeLabel = habitTypeLabel(template.habit_type);

  const location = useLocation();
  const adding = Boolean((location.state as { add?: boolean } | null)?.add);
  const [isEditing, setIsEditing] = useState(false);
  const [isLogging, setIsLogging] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const removeItems: ActionMenuItem[] = activeUserHabit
    ? [
        {
          key: "remove",
          label: "Remove from my habits",
          icon: <FaMinusCircle size={11} />,
          danger: true,
          onSelect: () => setShowRemoveModal(true),
        },
      ]
    : [];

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
      {activeUserHabit && isLogging && (
        <HabitLogModal habit={activeUserHabit} onClose={() => setIsLogging(false)} />
      )}

      {showRemoveModal && (
        <Modal
          onClose={() => setShowRemoveModal(false)}
          title={`Remove ${template.name}?`}
          icon={
            <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 text-ui-danger">
              <FaMinusCircle size={18} />
            </div>
          }
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <p className="text-sm text-ui-text leading-relaxed">
              Its logs and streak will be deleted. You can add it again later.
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
                Remove
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <div
        className={`flex sm:items-center justify-between pb-6 border-b border-ui-border ${
          activeUserHabit || template.is_owner ? "flex-col sm:flex-row items-start gap-5" : "items-start gap-2"
        }`}
      >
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
              {typeLabel && (
                <Badge variant="default" size="sm">
                  {typeLabel} habit
                </Badge>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-ui-text break-words">
              {template.name}
            </h1>

            <p className="text-sm text-ui-text-muted">
              Measured in <span className="text-ui-text font-semibold">{unitText}</span>
            </p>
          </div>
        </div>

        {(isLoggedIn || activeUserHabit) && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {isLoggedIn && <TemplateBookmarkButton templateId={template.id} />}
            {activeUserHabit && (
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
            )}
            {template.is_owner ? (
              <HabitTemplateOwnerActions
                template={template}
                extraItems={removeItems}
                onUpdated={onTemplateUpdated}
                onDeleted={onTemplateDeleted}
              />
            ) : (
              removeItems.length > 0 && (
                <ActionMenu label="Habit options" triggerSize="size-11" className="shrink-0" items={removeItems} />
              )
            )}
          </div>
        )}
      </div>

      {activeUserHabit && (
        <div className="flex flex-col gap-4 p-4 lg:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
              <FaCalendarCheck className="text-ui-accent text-base" />
              <span>Progress</span>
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

          <Button
            size="md"
            className="w-full sm:w-auto sm:self-end sm:px-8"
            onClick={() => setIsLogging(true)}
          >
            Log
          </Button>
        </div>
      )}

      {activeUserHabit?.publishing_type === PublishingType.PUBLIC && (
        <NearHabitLink templateId={template.id} />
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
            autoFocus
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
              <span>Activity</span>
            </h2>
          </div>
          <HabitHeatmapCalendar
            stats={habitStats}
            unitAbbreviation={template.unit_abbreviation ?? undefined}
            showSummary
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
          <h2 className="text-base font-semibold text-ui-text flex items-center gap-2">
            <FaPlus className="text-ui-accent text-sm" />
            <span>Add to your habits</span>
          </h2>

          <HabitTargetForm
            unitSuffix={unitSuffix}
            submitLabel="Add"
            submitIcon={<FaArrowRight size={12} />}
            onSubmit={handleAdopt}
            autoFocus={adding}
          />
        </div>
      )}
    </div>
  );
};

export default HabitDetailMainSection;

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  fetchHabitTemplate,
  takeHabitTemplate,
  type HabitTemplateDetails,
} from "@/features/habits/services/habitsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { HabitDetailMainSection } from "@/features/habits/components/HabitDetailMainSection";
import { HabitDetailRightSection } from "@/features/habits/components/HabitDetailRightSection";
import type { PublishingType } from "@/shared/types/publishing_types";
import type { TargetTypeApi } from "@/core/api/types";
import { useAuthStore } from "@/features/auth/store/authStore";

function HabitDetailPage() {
  const { habit_id } = useParams<{ habit_id: string }>();
  const [result, setResult] = useState<{
    id: string;
    template: HabitTemplateDetails | null;
    error: string | null;
  } | null>(null);
  const loading = !result || result.id !== habit_id;
  const template = loading ? null : result.template;
  const error = loading ? null : result.error;

  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const habitsLoaded = useUserHabitDataStore((s) => s.loaded);
  const habitsError = useUserHabitDataStore((s) => s.error);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (accessToken && !habitsLoaded) void fetchUserHabit();
  }, [accessToken, habitsLoaded, fetchUserHabit]);

  useEffect(() => {
    let isCancelled = false;
    if (!habit_id) return;

    fetchHabitTemplate(habit_id)
      .then((data) => {
        if (!isCancelled) setResult({ id: habit_id, template: data, error: null });
      })
      .catch(() => {
        if (!isCancelled) {
          setResult({ id: habit_id, template: null, error: "Habit template not found." });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [habit_id]);

  const handleAdopt = async (
    targetValue: number,
    targetType: TargetTypeApi,
    publishingType: PublishingType,
  ) => {
    if (!habit_id) return;
    await takeHabitTemplate({
      template_id: habit_id,
      target_value: targetValue,
      target_type: targetType,
      publishing_type: publishingType,
    });
    await fetchUserHabit();
  };

  if (loading) {
    return (
      <div className="flex-1 h-full rounded-2xl border border-ui-border bg-ui-surface flex items-center justify-center text-xs text-ui-text-muted">
        Loading habit details...
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="flex-1 h-full rounded-2xl border border-ui-border bg-ui-surface flex items-center justify-center text-xs text-ui-text-muted">
        {error || "Habit template not found."}
      </div>
    );
  }

  return (
    <>
      <title>{`${template.name} \u00b7 UpFler Habits`}</title>
      <HabitDetailMainSection
        key={template.id}
        template={template}
        canAdopt={!!accessToken && habitsLoaded && !habitsError}
        onAdopt={handleAdopt}
      />
      <HabitDetailRightSection
        currentTemplateId={template.id}
        categoryName={template.category_name}
      />
    </>
  );
}

export default HabitDetailPage;

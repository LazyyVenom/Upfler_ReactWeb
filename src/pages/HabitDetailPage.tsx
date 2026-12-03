import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  fetchHabitTemplate,
  type HabitTemplateDetails,
} from "@/features/habits/services/habitsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { HabitDetailMainSection } from "@/features/habits/components/HabitDetailMainSection";
import { HabitDetailRightSection } from "@/features/habits/components/HabitDetailRightSection";
import { useAuthStore } from "@/features/auth/store/authStore";
import axios from "axios";
import { getApiError } from "@/core/api/errors";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl } from "@/shared/seo/site";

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
      .catch((err: unknown) => {
        if (isCancelled) return;
        const notFound = axios.isAxiosError(err) && err.response?.status === 404;
        setResult({
          id: habit_id,
          template: null,
          error: notFound
            ? "Habit template not found."
            : getApiError(err, "Failed to load habit template."),
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [habit_id]);

  usePageMeta(
    template
      ? {
          title: `${template.name} Habit Tracker \u00b7 Track ${template.name} Free on UpFler`,
          description: `Track ${template.name} as a daily, weekly or monthly ${template.category_name.toLowerCase()} habit on UpFler, measured in ${template.unit_name.toLowerCase()}. Keep a streak, earn XP and share your progress for free.`,
          path: `/habits/${template.id}`,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Habits", item: absoluteUrl("/habits") },
              {
                "@type": "ListItem",
                position: 2,
                name: template.name,
                item: absoluteUrl(`/habits/${template.id}`),
              },
            ],
          },
        }
      : null,
  );

  if (loading) {
    return (
      <div className="flex-1 h-full">
        <SkeletonList count={4} lines={3} />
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
      <HabitDetailMainSection
        key={template.id}
        template={template}
        canAdopt={!!accessToken && habitsLoaded && !habitsError}
        isLoggedIn={!!accessToken}
      />
      <HabitDetailRightSection
        currentTemplateId={template.id}
        categoryName={template.category_name}
      />
    </>
  );
}

export default HabitDetailPage;

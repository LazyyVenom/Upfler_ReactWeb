import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchHabitTemplate,
  type HabitTemplateDetails,
} from "@/features/habits/services/habitsApi";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { HabitDetailMainSection } from "@/features/habits/components/HabitDetailMainSection";
import { HabitDetailRightSection } from "@/features/habits/components/HabitDetailRightSection";
import { useAuthStore } from "@/features/auth/store/authStore";
import {
  FailureView,
  failureKindFromError,
  isMissingError,
  type FailureKind,
} from "@/shared/components/Failure";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl } from "@/shared/seo/site";
import { isUuid } from "@/core/api/path";

function HabitDetailView() {
  const { habit_id } = useParams<{ habit_id: string }>();
  const [result, setResult] = useState<{
    id: string;
    template: HabitTemplateDetails | null;
    failure: FailureKind | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();
  const loading = !result || result.id !== habit_id;
  const template = loading ? null : result.template;
  const failure = loading ? null : result.failure;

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
        if (!isCancelled) setResult({ id: habit_id, template: data, failure: null });
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        setResult({
          id: habit_id,
          template: null,
          failure: isMissingError(err) ? "notFound" : failureKindFromError(err),
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [habit_id, attempt]);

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
      <div className="w-full flex-1 lg:h-full">
        <SkeletonList count={4} lines={3} />
      </div>
    );
  }

  if (!template) {
    return (
      <FailureView
        variant="panel"
        kind={failure ?? "notFound"}
        onRetry={() => {
          setResult(null);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  return (
    <>
      <HabitDetailMainSection
        key={template.id}
        template={template}
        canAdopt={!!accessToken && habitsLoaded && !habitsError}
        isLoggedIn={!!accessToken}
        onTemplateUpdated={(updated) =>
          setResult({ id: updated.id, template: { ...template, ...updated }, failure: null })
        }
        onTemplateDeleted={() => navigate("/habits", { replace: true })}
      />
      <HabitDetailRightSection
        currentTemplateId={template.id}
        categoryName={template.category_name}
      />
    </>
  );
}

function HabitDetailPage() {
  const { habit_id } = useParams<{ habit_id: string }>();
  if (!isUuid(habit_id)) return <FailureView variant="panel" kind="notFound" />;
  return <HabitDetailView />;
}

export default HabitDetailPage;

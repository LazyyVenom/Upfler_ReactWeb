import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowRight, FaCheck } from "react-icons/fa";
import fetchUserInfo from "@/features/profile/services/userProfileApi";
import type { UserInfo } from "@/features/profile/types/userInfo";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import {
  fetchHabitTemplate,
  type HabitTemplateDetails,
} from "@/features/habits/services/habitsApi";
import { HabitIcon } from "@/features/habits/components/HabitIcon";
import AddableHabitList from "@/features/habits/components/AddableHabitList";
import AddHabitButton from "@/features/habits/components/AddHabitButton";
import HabitProgressItem from "@/features/habits/components/HabitProgressItem";
import { fetchUserHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import StatSummaryCards from "@/features/analytics/components/StatSummaryCards";
import { formatConsistency } from "@/features/analytics/utils/consistency";
import HabitHeatmapCalendar from "@/features/analytics/components/HabitHeatmapCalendar";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import { useAuthStore } from "@/features/auth/store/authStore";
import { JoinCta } from "@/features/auth/components/AuthLinks";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";
import { flattenPublished } from "@/shared/utils/publishTypeHandler";
import { Badge, StreakBadge } from "@/shared/components/Badge";
import {
  FailureView,
  failureKindFromError,
  isMissingError,
  type FailureKind,
} from "@/shared/components/Failure";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { ProgressCapsule } from "@/shared/components/Progress";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl } from "@/shared/seo/site";
import { isUsername, isUuid } from "@/core/api/path";

type LoadState =
  | { key: string; status: "missing" }
  | { key: string; status: "error"; kind: FailureKind }
  | {
      key: string;
      status: "ready";
      profile: UserInfo;
      habit: UserHabitProgress;
      stats: HabitStatsResponse | null;
      template: HabitTemplateDetails | null;
    };

const PERIOD: Record<string, string> = {
  DAILY: "day",
  WEEKLY: "week",
  MONTHLY: "month",
};

async function loadHabit(username: string, habitId: string) {
  const [profile, stats, template] = await Promise.all([
    fetchUserInfo(username),
    fetchUserHabitStats(username, habitId).catch((err: unknown) => {
      if (isMissingError(err)) return null;
      throw err;
    }),
    fetchHabitTemplate(habitId).catch(() => null),
  ]);
  const habit = flattenPublished(profile.user_progress).find(
    (h) => h.template_id === habitId,
  );
  return { profile, habit, stats, template };
}

function UserHabitView() {
  const { username = "", habit_id = "" } = useParams<{
    username: string;
    habit_id: string;
  }>();
  const key = `${username}/${habit_id}`;
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const [state, setState] = useState<LoadState | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadHabit(username, habit_id)
      .then(({ profile, habit, stats, template }) => {
        if (cancelled) return;
        setState(
          habit
            ? { key, status: "ready", profile, habit, stats, template }
            : { key, status: "missing" },
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState(
          isMissingError(err)
            ? { key, status: "missing" }
            : { key, status: "error", kind: failureKindFromError(err) },
        );
      });
    return () => {
      cancelled = true;
    };
  }, [key, username, habit_id, isLoggedIn, attempt]);

  const current = state?.key === key ? state : null;
  const ready = current?.status === "ready" ? current : null;
  const displayName = ready ? ready.profile.name || `@${ready.profile.username}` : "";

  usePageMeta(
    ready
      ? {
          title: `${displayName}'s ${ready.habit.name} habit${ready.habit.streak > 0 ? ` · ${ready.habit.streak} ${PERIOD[ready.habit.target_type]} streak` : ""} · UpFler`,
          description: `${displayName} tracks ${ready.habit.name} on UpFler with a ${ready.habit.target_type.toLowerCase()} target of ${ready.habit.target_value}${ready.habit.unit_abbreviation ? ` ${ready.habit.unit_abbreviation}` : ""}.${ready.stats ? ` Longest streak ${ready.stats.longest_streak}, ${formatConsistency(ready.stats.completion_rate)} consistency over the last year.` : ""} See the activity history and start tracking it yourself.`,
          path: `/u/${ready.profile.username}/h/${ready.habit.template_id}`,
          type: "profile",
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: displayName,
                item: absoluteUrl(`/u/${ready.profile.username}`),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: ready.habit.name,
                item: absoluteUrl(`/u/${ready.profile.username}/h/${ready.habit.template_id}`),
              },
            ],
          },
        }
      : null,
  );

  if (!current) {
    return (
      <div className="w-full flex-1 lg:h-full">
        <SkeletonList count={4} lines={3} />
      </div>
    );
  }

  if (current.status === "missing") {
    return (
      <FailureView
        variant="panel"
        kind="notFound"
        actions={[
          { label: `View @${username}`, to: `/u/${username}`, primary: true },
          { label: "Browse habits", to: "/habits" },
        ]}
      />
    );
  }

  if (current.status === "error") {
    return (
      <FailureView
        variant="panel"
        kind={current.kind}
        onRetry={() => setAttempt((n) => n + 1)}
      />
    );
  }

  const { profile, habit, stats, template } = current;
  const unit = habit.unit_abbreviation ?? "";
  const otherHabits = flattenPublished(profile.user_progress).filter(
    (h) => h.template_id !== habit.template_id,
  );

  return (
    <>
      <div className="w-full lg:flex-1 min-w-0 lg:h-full px-4 pt-4 pb-6 sm:px-6 lg:p-8 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface lg:overflow-y-auto lg:shadow-2xs flex flex-col gap-6">
        <Link
          to={`/u/${profile.username}`}
          className="flex items-center gap-2.5 min-w-0 self-start group/user"
        >
          <UserAvatar
            src={profile.avatar_url}
            username={profile.username}
            name={profile.name}
            size={32}
          />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-ui-text-heading group-hover/user:text-ui-accent transition-colors truncate">
              {profile.name || `@${profile.username}`}
            </span>
            {profile.name && (
              <span className="text-[11px] text-ui-text-muted truncate">
                @{profile.username}
              </span>
            )}
          </div>
        </Link>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-ui-border">
          <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto sm:flex-1">
            <div className="w-16 h-16 rounded-2xl border-2 border-ui-border bg-ui-surface-raised flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
              <HabitIcon
                name={habit.name}
                category={template?.category_name}
                className="text-ui-text-secondary text-2xl"
              />
            </div>
            <div className="flex flex-col min-w-0 flex-1 gap-1">
              {template && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="accent-subtle" size="sm" className="uppercase tracking-wider">
                    {template.category_name}
                  </Badge>
                </div>
              )}
              <h1 className="text-xl sm:text-2xl font-bold text-ui-text truncate">
                {habit.name}
              </h1>
              <div className="flex items-center gap-2 text-sm text-ui-text-muted">
                <StreakBadge streak={habit.streak} size="xs" period={habit.target_type} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            {template && (
              <Link
                to={`/habits/${habit.template_id}`}
                className="flex items-center gap-1.5 text-xs font-semibold text-ui-accent hover:underline shrink-0"
              >
                <span>{profile.mine ? "Manage habit" : "About this habit"}</span>
                <FaArrowRight size={10} />
              </Link>
            )}
            {isLoggedIn && !profile.mine && <AddHabitButton habit={habit} />}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex-1">
            <ProgressCapsule value={habit.value} max={habit.target_value} size="sm" />
          </div>
          <span className="flex items-center gap-1.5 shrink-0 text-xs text-ui-text-muted tabular-nums">
            <span>
              <span className="font-semibold text-ui-text">{formatAmount(habit.value)}</span>
              /{formatAmount(habit.target_value)} {unitLabel(habit.target_value, unit)}
            </span>
            {habit.target_value > 0 && habit.value >= habit.target_value && (
              <FaCheck size={10} className="text-ui-accent shrink-0" title="Goal reached" />
            )}
          </span>
        </div>

        {stats && <StatSummaryCards stats={stats} />}

        {stats && (
          <div className="flex flex-col gap-3 p-3.5 sm:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
            <h2 className="text-base font-semibold text-ui-text">Activity</h2>
            <HabitHeatmapCalendar stats={stats} unitAbbreviation={unit} />
          </div>
        )}

        {!isLoggedIn && <JoinCta title={`Track ${habit.name} too`} />}
      </div>

      {otherHabits.length > 0 && (
        <div className="w-full lg:w-80 xl:w-88 shrink-0 lg:h-full border-t border-ui-border px-4 pt-5 pb-6 sm:px-6 lg:p-4 lg:rounded-2xl lg:border lg:bg-ui-surface flex flex-col gap-4 lg:shadow-2xs lg:overflow-y-auto">
          <RightSideWrapper heading={`More from @${profile.username}`} maxHeight="lg:max-h-72">
            {profile.mine ? (
              <div className="flex flex-col divide-y divide-ui-border/60 w-full lg:divide-y-0 lg:gap-1.5">
                {otherHabits.map((h) => (
                  <HabitProgressItem
                    key={h.template_id}
                    href={`/u/${profile.username}/h/${h.template_id}`}
                    name={h.name}
                    value={h.value}
                    target_value={h.target_value}
                    unit_abbreviation={h.unit_abbreviation ?? ""}
                    streak={h.streak}
                    target_type={h.target_type}
                  />
                ))}
              </div>
            ) : (
              <AddableHabitList username={profile.username} habits={otherHabits} />
            )}
          </RightSideWrapper>
        </div>
      )}
    </>
  );
}

function UserHabitPage() {
  const { username = "", habit_id = "" } = useParams<{ username: string; habit_id: string }>();
  if (!isUsername(username) || !isUuid(habit_id)) return <FailureView variant="panel" kind="notFound" />;
  return <UserHabitView />;
}

export default UserHabitPage;

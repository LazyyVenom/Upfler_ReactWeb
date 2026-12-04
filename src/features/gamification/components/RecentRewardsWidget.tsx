import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect, useState } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";
import {
  getRewardHistory,
  type RewardEvent,
} from "@/features/gamification/services/rewardsApi";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";

const SOURCE_LABELS: Record<string, string> = {
  TASK_COMPLETE: "Task",
  HABIT_COMPLETE: "Habit",
  STREAK_DAY: "Streak",
  LEARNING_CREATE: "Learning",
  FOCUS_SESSION: "Focus",
  LEVEL_UP: "Level up",
};

const CAPPED_SOURCES = new Set([
  "TASK_COMPLETE",
  "HABIT_COMPLETE",
  "LEARNING_CREATE",
  "FOCUS_SESSION",
]);

function signed(value: number, unit: string): string {
  return `${value > 0 ? "+" : ""}${value} ${unit}`;
}

function summary(event: RewardEvent): string {
  const parts: string[] = [];
  if (event.xp) parts.push(signed(event.xp, "XP"));
  if (event.treats) parts.push(signed(event.treats, "treats"));
  if (parts.length === 0 && event.pet_xp) parts.push(signed(event.pet_xp, "pet XP"));
  if (parts.length > 0) return parts.join(" · ");
  return CAPPED_SOURCES.has(event.source_type) ? "Daily cap reached" : "";
}

function RecentRewardsWidget() {
  const [events, setEvents] = useState<RewardEvent[] | null>(null);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      getRewardHistory(20)
        .then((data) => {
          if (!active) return;
          setEvents(data);
          setFailure(null);
        })
        .catch((err: unknown) => {
          if (active) setFailure(failureKindFromError(err));
        });
    };
    load();
    const unsubscribe = subscribeRewards(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [attempt]);

  return (
    <RightSideWrapper heading="Recent Rewards">
      {events === null ? (
        failure ? (
          <FailureInline compact kind={failure} onRetry={() => setAttempt((n) => n + 1)} />
        ) : (
          <SkeletonList count={3} lines={1} />
        )
      ) : events.length === 0 ? (
        <span className="text-xs text-ui-text-muted py-1">No rewards yet</span>
      ) : (
        events.map((event) => (
          <div
            key={`${event.source_type}:${event.source_id}:${event.created_at}`}
            className="flex items-center justify-between gap-2 text-xs py-1"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="font-medium text-ui-text truncate">
                {SOURCE_LABELS[event.source_type] ?? event.source_type}
              </span>
              <span className="text-[11px] text-ui-text-faded shrink-0">
                {new Date(event.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </span>
            <span className="text-[11px] text-ui-text-muted tabular-nums shrink-0">
              {summary(event)}
            </span>
          </div>
        ))
      )}
    </RightSideWrapper>
  );
}

export default RecentRewardsWidget;

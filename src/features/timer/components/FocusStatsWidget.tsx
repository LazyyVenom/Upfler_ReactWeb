import React, { useEffect, useMemo } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components/Card";
import { useFocusSessionsStore, STATS_DAYS } from "../store/focusSessionsStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { profileDateKey, useProfileTimeZone } from "@/features/profile/utils/profileDate";
import { formatDuration } from "../utils/duration";

export const FocusStatsWidget: React.FC = () => {
  const stats = useFocusSessionsStore((s) => s.stats);
  const statsLoading = useFocusSessionsStore((s) => s.statsLoading);
  const statsError = useFocusSessionsStore((s) => s.statsError);
  const fetchStats = useFocusSessionsStore((s) => s.fetchStats);
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const timeZone = useProfileTimeZone();

  useEffect(() => {
    void fetchStats();
  }, [fetchStats, timeZone]);

  const habitRows = useMemo(() => {
    if (!stats) return [];
    const names = new Map(userHabits.map((h) => [h.template_id, h.name]));
    return stats.by_habit
      .flatMap((row) => {
        const name = row.template_id ? names.get(row.template_id) : undefined;
        return name ? [{ id: row.template_id as string, name, seconds: row.seconds }] : [];
      })
      .sort((a, b) => b.seconds - a.seconds);
  }, [stats, userHabits]);

  if (!stats) {
    return (
      <RightSideWrapper heading="Focus Time">
        {statsError && !statsLoading ? (
          <div className="p-4 rounded-xl border border-dashed border-ui-border text-center flex flex-col items-center gap-1.5 text-xs text-ui-text-muted w-full">
            <span>{statsError}</span>
            <button
              type="button"
              onClick={() => void fetchStats()}
              className="text-[11px] font-semibold text-ui-text hover:text-ui-accent cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-ui-border text-center text-xs text-ui-text-muted w-full">
            Loading...
          </div>
        )}
      </RightSideWrapper>
    );
  }

  const todayKey = profileDateKey(new Date(), timeZone);
  const today = stats.by_day.find((d) => d.date === todayKey);

  return (
    <RightSideWrapper heading="Focus Time">
      <div className="flex flex-col gap-2.5 w-full">
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-ui-text-muted">Today</span>
            <span className="text-base font-bold text-ui-text tabular-nums">
              {formatDuration(today?.seconds ?? 0)}
            </span>
          </div>
          <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-ui-text-muted">
              {STATS_DAYS} days
            </span>
            <span className="text-base font-bold text-ui-text tabular-nums">
              {formatDuration(stats.total_seconds)}
            </span>
          </div>
        </div>

        {habitRows.map((row) => {
          const Icon = getHabitIconComponent(row.name);
          return (
            <CardItem key={row.id} size="sm" className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Icon size={11} className="shrink-0 text-ui-text-muted" />
                <span className="text-xs font-semibold text-ui-text truncate" title={row.name}>
                  {row.name}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-ui-text-muted tabular-nums shrink-0">
                {formatDuration(row.seconds)}
              </span>
            </CardItem>
          );
        })}
      </div>
    </RightSideWrapper>
  );
};

export default FocusStatsWidget;

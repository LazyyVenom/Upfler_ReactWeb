import { useEffect, useMemo, useState } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import MultiHabitKpiBar from "@/features/analytics/components/MultiHabitKpiBar";
import MultiHabitConsistencyMatrix from "@/features/analytics/components/MultiHabitConsistencyMatrix";
import MultiHabitRoutineCards from "@/features/analytics/components/MultiHabitRoutineCards";
import { FaLeaf } from "react-icons/fa";

export function MultiHabitAnalyticsSection() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const habitsLoading = useUserHabitDataStore((s) => s.loading);
  const habitsError = useUserHabitDataStore((s) => s.error);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const habitStatsMap = useMultiHabitAnalyticsStore((s) => s.habitStatsMap);
  const fetchAllHabitStats = useMultiHabitAnalyticsStore((s) => s.fetchAllHabitStats);
  const computeAnalyticsData = useMultiHabitAnalyticsStore((s) => s.computeAnalyticsData);
  const multiLoading = useMultiHabitAnalyticsStore((s) => s.loading);
  const multiError = useMultiHabitAnalyticsStore((s) => s.error);

  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(user_habits.length > 0);

  useEffect(() => {
    fetchUserHabit().finally(() => {
      setHasAttemptedFetch(true);
    });
  }, [fetchUserHabit]);

  useEffect(() => {
    if (user_habits.length > 0) {
      fetchAllHabitStats(user_habits);
    }
  }, [user_habits, fetchAllHabitStats]);

  const multiData = useMemo(() => {
    return computeAnalyticsData(user_habits, habitStatsMap);
  }, [computeAnalyticsData, user_habits, habitStatsMap]);

  const isHabitsLoading =
    (!hasAttemptedFetch && user_habits.length === 0) ||
    (habitsLoading && user_habits.length === 0);

  const isStatsLoading =
    user_habits.length > 0 &&
    (multiLoading || Object.keys(habitStatsMap).length === 0);

  if (isHabitsLoading || isStatsLoading) {
    return (
      <div className="flex flex-col gap-4 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
          <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
        </div>
        <div className="h-64 rounded-2xl bg-ui-surface-raised border border-ui-border" />
      </div>
    );
  }

  if (hasAttemptedFetch && !habitsLoading && user_habits.length === 0) {
    return (
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center">
          <FaLeaf className="text-ui-accent text-xl" />
        </div>
        <div className="flex flex-col gap-1 max-w-sm">
          <h3 className="font-semibold text-sm text-ui-text-heading">
            No active habits yet.
          </h3>
          <p className="text-xs text-ui-text-muted">
            Adopt habits from the tracker tab to view your multi-habit consistency matrix and comparative trends.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Errors if any */}
      {(multiError || habitsError) && (
        <div className="text-xs text-ui-danger px-3 py-2 rounded-xl border border-ui-danger/30 bg-ui-danger/10">
          {multiError || habitsError}
        </div>
      )}

      {/* Top KPI Banner */}
      <MultiHabitKpiBar data={multiData} />

      {/* Master Multi-Habit Consistency Matrix */}
      <MultiHabitConsistencyMatrix data={multiData} />

      {/* Responsive Live Cards for All Habits */}
      <MultiHabitRoutineCards
        data={multiData}
        onSelectHabitForDeepDive={() => {}}
      />
    </div>
  );
}

export default MultiHabitAnalyticsSection;

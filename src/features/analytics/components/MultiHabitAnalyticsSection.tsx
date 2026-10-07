import { useEffect, useMemo } from "react";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import MultiHabitKpiBar from "@/features/analytics/components/MultiHabitKpiBar";
import MultiHabitConsistencyMatrix from "@/features/analytics/components/MultiHabitConsistencyMatrix";
import MultiHabitRoutineCards from "@/features/analytics/components/MultiHabitRoutineCards";
import { FaLeaf } from "react-icons/fa";

export function MultiHabitAnalyticsSection() {
  const overview = useMultiHabitAnalyticsStore((s) => s.overview);
  const fetchOverview = useMultiHabitAnalyticsStore((s) => s.fetchOverview);
  const computeAnalyticsData = useMultiHabitAnalyticsStore((s) => s.computeAnalyticsData);
  const loading = useMultiHabitAnalyticsStore((s) => s.loading);
  const error = useMultiHabitAnalyticsStore((s) => s.error);
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const habitsLoaded = useUserHabitDataStore((s) => s.loaded);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    if (!habitsLoaded) void fetchUserHabit();
  }, [habitsLoaded, fetchUserHabit]);

  const multiData = useMemo(
    () => computeAnalyticsData(overview, userHabits),
    [computeAnalyticsData, overview, userHabits],
  );

  const isLoading = overview === null && (loading || error === null);
  const isEmpty = overview !== null && overview.habits.length === 0;

  if (isLoading) {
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

  if (overview === null && error) {
    return (
      <div className="flex items-center justify-between gap-2 text-xs text-ui-danger px-3 py-2 rounded-xl border border-ui-danger/30 bg-ui-danger/10">
        <span>{error}</span>
        <button
          type="button"
          onClick={() => void fetchOverview()}
          className="text-[11px] font-semibold text-ui-text hover:text-ui-accent cursor-pointer shrink-0"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center">
          <FaLeaf className="text-ui-accent text-xl" />
        </div>
        <div className="flex flex-col gap-1 max-w-sm">
          <h3 className="font-semibold text-sm text-ui-text">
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
      {error && (
        <div className="text-xs text-ui-danger px-3 py-2 rounded-xl border border-ui-danger/30 bg-ui-danger/10">
          {error}
        </div>
      )}

      <MultiHabitKpiBar data={multiData} />

      <MultiHabitConsistencyMatrix data={multiData} />

      <MultiHabitRoutineCards data={multiData} />
    </div>
  );
}

export default MultiHabitAnalyticsSection;

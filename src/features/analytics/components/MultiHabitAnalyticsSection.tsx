import { Link } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import MultiHabitKpiBar from "@/features/analytics/components/MultiHabitKpiBar";
import MultiHabitConsistencyMatrix from "@/features/analytics/components/MultiHabitConsistencyMatrix";
import { FaLeaf } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";

export function MultiHabitAnalyticsSection() {
  const overview = useMultiHabitAnalyticsStore((s) => s.overview);
  const fetchOverview = useMultiHabitAnalyticsStore((s) => s.fetchOverview);
  const computeAnalyticsData = useMultiHabitAnalyticsStore((s) => s.computeAnalyticsData);
  const loading = useMultiHabitAnalyticsStore((s) => s.loading);
  const error = useMultiHabitAnalyticsStore((s) => s.error);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const multiData = useMemo(() => computeAnalyticsData(overview), [computeAnalyticsData, overview]);

  const isLoading = overview === null && (loading || error === null);
  const isEmpty = overview !== null && overview.habits.length === 0;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 animate-pulse">
        <div className="h-[76px] rounded-2xl bg-ui-surface-raised border border-ui-border" />
        <div className="h-[400px] rounded-2xl bg-ui-surface-raised border border-ui-border" />
      </div>
    );
  }

  if (overview === null && error) {
    return (
      <FailureInline bordered error={error} onRetry={() => void fetchOverview()} />
    );
  }

  if (isEmpty) {
    return (
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center">
          <FaLeaf className="text-ui-accent text-xl" />
        </div>
        <h3 className="font-semibold text-sm text-ui-text">
          No habits yet
        </h3>
        <Link
          to="/habits"
          className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-ui-bold text-ui-text-inverse text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Add a habit
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      {error && (
        <FailureInline compact bordered error={error} onRetry={() => void fetchOverview()} />
      )}

      <MultiHabitKpiBar data={multiData} />

      <MultiHabitConsistencyMatrix data={multiData} />
    </div>
  );
}

export default MultiHabitAnalyticsSection;

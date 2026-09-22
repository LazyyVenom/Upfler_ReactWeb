import { useEffect, useState, useMemo } from "react";
import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useMultiHabitAnalyticsStore } from "@/features/analytics/store/multiHabitAnalyticsStore";
import HabitSelector from "@/features/analytics/components/HabitSelector";
import PeriodSelector from "@/features/analytics/components/PeriodSelector";
import HabitHeatmapCalendar from "@/features/analytics/components/HabitHeatmapCalendar";
import HabitTrendChart from "@/features/analytics/components/HabitTrendChart";
import StatSummaryCards from "@/features/analytics/components/StatSummaryCards";
import MultiHabitKpiBar from "@/features/analytics/components/MultiHabitKpiBar";
import MultiHabitConsistencyMatrix from "@/features/analytics/components/MultiHabitConsistencyMatrix";
import MultiHabitComparativeChart from "@/features/analytics/components/MultiHabitComparativeChart";
import MultiHabitRoutineCards from "@/features/analytics/components/MultiHabitRoutineCards";
import { SegmentedToggle, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { FaLeaf, FaTh, FaChartLine, FaCalendarAlt, FaArrowLeft } from "react-icons/fa";

type AnalyticsViewMode = "MATRIX" | "TRENDS" | "DEEP_DIVE";

const VIEW_OPTIONS: SegmentedToggleOption<AnalyticsViewMode>[] = [
  { key: "MATRIX", label: "Multi-Habit Matrix", icon: <FaTh size={11} /> },
  { key: "TRENDS", label: "Comparative Trends", icon: <FaChartLine size={11} /> },
  { key: "DEEP_DIVE", label: "Single Habit Deep Dive", icon: <FaCalendarAlt size={11} /> },
];

function HabitsAnalyticsSection() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const stats = useAnalyticsStore((s) => s.stats);
  const singleLoading = useAnalyticsStore((s) => s.loading);
  const singleError = useAnalyticsStore((s) => s.error);
  const selectedHabitId = useAnalyticsStore((s) => s.selectedHabitId);
  const selectHabit = useAnalyticsStore((s) => s.selectHabit);

  const fetchAllHabitStats = useMultiHabitAnalyticsStore((s) => s.fetchAllHabitStats);
  const computeAnalyticsData = useMultiHabitAnalyticsStore((s) => s.computeAnalyticsData);
  const multiLoading = useMultiHabitAnalyticsStore((s) => s.loading);
  const multiError = useMultiHabitAnalyticsStore((s) => s.error);

  const [viewMode, setViewMode] = useState<AnalyticsViewMode>("MATRIX");

  // Fetch all habit stats when habits load
  useEffect(() => {
    if (user_habits.length > 0) {
      fetchAllHabitStats(user_habits);
      if (!selectedHabitId) {
        selectHabit(user_habits[0].template_id);
      }
    }
  }, [user_habits, fetchAllHabitStats, selectedHabitId, selectHabit]);

  const multiData = useMemo(() => {
    return computeAnalyticsData(user_habits);
  }, [computeAnalyticsData, user_habits]);

  const selectedHabit = user_habits.find(
    (h) => h.template_id === selectedHabitId
  );

  const hasData = stats && Object.keys(stats.data).length > 0;

  if (user_habits.length === 0) {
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
      {/* Top View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-ui-border">
        <SegmentedToggle<AnalyticsViewMode>
          options={VIEW_OPTIONS}
          activeKey={viewMode}
          onChange={setViewMode}
          size="sm"
        />

        {viewMode === "DEEP_DIVE" && (
          <button
            type="button"
            onClick={() => setViewMode("MATRIX")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-xs font-semibold text-ui-text transition-colors cursor-pointer shadow-2xs"
          >
            <FaArrowLeft size={10} />
            <span>Back to Multi-Habit Matrix</span>
          </button>
        )}
      </div>

      {/* Errors if any */}
      {(multiError || singleError) && (
        <div className="text-xs text-ui-danger px-3 py-2 rounded-xl border border-ui-danger/30 bg-ui-danger/10">
          {multiError || singleError}
        </div>
      )}

      {/* Loading Skeleton */}
      {(multiLoading || (viewMode === "DEEP_DIVE" && singleLoading)) && (
        <div className="flex flex-col gap-4 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
            <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
            <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
            <div className="h-20 rounded-2xl bg-ui-surface-raised border border-ui-border" />
          </div>
          <div className="h-64 rounded-2xl bg-ui-surface-raised border border-ui-border" />
        </div>
      )}

      {/* VIEW 1: Multi-Habit Matrix & Synergy (Default Crazy View) */}
      {viewMode === "MATRIX" && (
        <div className="flex flex-col gap-5">
          {/* Top KPI Banner */}
          <MultiHabitKpiBar data={multiData} />

          {/* Master Multi-Habit Consistency Matrix */}
          <MultiHabitConsistencyMatrix data={multiData} />

          {/* Responsive Live Cards for All Habits */}
          <MultiHabitRoutineCards
            data={multiData}
            onSelectHabitForDeepDive={(id) => {
              selectHabit(id);
              setViewMode("DEEP_DIVE");
            }}
          />

          {/* Comparative Velocity Curves */}
          <MultiHabitComparativeChart data={multiData} />
        </div>
      )}

      {/* VIEW 2: Comparative Trends View */}
      {viewMode === "TRENDS" && (
        <div className="flex flex-col gap-5">
          {/* Top KPI Banner */}
          <MultiHabitKpiBar data={multiData} />

          {/* Multi-Series Velocity Curves */}
          <MultiHabitComparativeChart data={multiData} />

          {/* Matrix below for reference */}
          <MultiHabitConsistencyMatrix data={multiData} />
        </div>
      )}

      {/* VIEW 3: Single Habit Drilldown */}
      {viewMode === "DEEP_DIVE" && (
        <div className="flex flex-col gap-5">
          {/* Single Habit Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <HabitSelector />
            <PeriodSelector />
          </div>

          {!singleLoading && stats && (
            <div className="flex flex-col gap-5">
              {/* Stat Summary Cards */}
              <StatSummaryCards stats={stats} />

              {/* Activity Calendar / Heatmap Card */}
              <div className="flex flex-col gap-3 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-ui-text-heading">
                    Activity Calendar
                  </h2>
                  {selectedHabit && (
                    <span className="text-xs text-ui-text-muted">
                      — {selectedHabit.name}
                    </span>
                  )}
                </div>
                <HabitHeatmapCalendar
                  stats={stats}
                  unitAbbreviation={selectedHabit?.unit_abbreviation}
                />
              </div>

              {/* Value Trend Chart */}
              {hasData && (
                <div className="flex flex-col gap-3 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
                  <h2 className="text-sm font-semibold text-ui-text-heading">
                    Value Over Time
                    {selectedHabit?.unit_abbreviation
                      ? ` (${selectedHabit.unit_abbreviation})`
                      : ""}
                  </h2>
                  <HabitTrendChart
                    stats={stats}
                    unitAbbreviation={selectedHabit?.unit_abbreviation}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default HabitsAnalyticsSection;

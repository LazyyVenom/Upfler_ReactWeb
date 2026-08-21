import { useEffect, useState, useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Outlet, useSearchParams, useLocation } from "react-router-dom";
import HabitItem from "@/features/habits/components/HabitItem";
import HabitsAnalyticsSection from "@/features/habits/components/HabitsAnalyticsSection";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import { FaLeaf, FaChartBar } from "react-icons/fa";

type ViewMode = "TRACKER" | "ANALYTICS";
type TabFilter = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";

const TABS: { label: string; key: TabFilter }[] = [
  { label: "All", key: "ALL" },
  { label: "Daily", key: "DAILY" },
  { label: "Weekly", key: "WEEKLY" },
  { label: "Monthly", key: "MONTHLY" },
];

function HabitTemplateMainSectionChild() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const loading = useUserHabitDataStore((s) => s.loading);
  const error = useUserHabitDataStore((s) => s.error);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);

  const [viewMode, setViewMode] = useState<ViewMode>("TRACKER");
  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");

  const [searchParams] = useSearchParams();
  const location = useLocation();

  const highlightParam = useMemo(() => {
    return (
      searchParams.get("highlight") ||
      (location.hash ? location.hash.replace("#habit-", "") : null)
    );
  }, [searchParams, location.hash]);

  const habits = useMemo(() => user_habits ?? [], [user_habits]);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  const filtered = useMemo(() => {
    return activeTab === "ALL"
      ? habits
      : habits.filter((h) => h.target_type?.toUpperCase() === activeTab);
  }, [habits, activeTab]);

  const countFor = (value: TabFilter) =>
    value === "ALL"
      ? habits.length
      : habits.filter((h) => h.target_type?.toUpperCase() === value).length;

  const tabsWithCounts: TabItem<TabFilter>[] = TABS.map((t) => ({
    key: t.key,
    label: t.label,
    count: countFor(t.key),
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* Top View Mode Switcher: Tracker vs Analytics */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-ui-border">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-ui-surface-raised border border-ui-border">
          <button
            type="button"
            onClick={() => setViewMode("TRACKER")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              viewMode === "TRACKER"
                ? "bg-ui-bold text-ui-text-inverse shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            <FaLeaf size={11} className={viewMode === "TRACKER" ? "text-ui-accent" : ""} />
            <span>Habit Tracker</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("ANALYTICS")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              viewMode === "ANALYTICS"
                ? "bg-ui-bold text-ui-text-inverse shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            <FaChartBar size={11} className={viewMode === "ANALYTICS" ? "text-ui-accent" : ""} />
            <span>Analytics & Heatmaps</span>
          </button>
        </div>

        <span className="text-xs text-ui-text-muted">
          {habits.length} Active {habits.length === 1 ? "Habit" : "Habits"}
        </span>
      </div>

      {/* Tracker View */}
      {viewMode === "TRACKER" && (
        <>
          {/* Sub-filter tabs */}
          <UnderlineTabs<TabFilter>
            tabs={tabsWithCounts}
            activeKey={activeTab}
            onChange={setActiveTab}
            className="mb-1"
          />

          {loading && (
            <div className="text-xs text-ui-text-muted py-2">
              Loading progress...
            </div>
          )}
          {error && (
            <div className="text-xs text-ui-danger py-2">
              {typeof error === "string" ? error : JSON.stringify(error)}
            </div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="text-xs text-ui-text-muted py-4 text-center">
              No habits found for this filter.
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <ul className="flex flex-col gap-2.5">
              {filtered.map((habit) => (
                <HabitItem
                  key={habit.template_id}
                  habit={habit}
                  isHighlighted={highlightParam === habit.template_id}
                />
              ))}
            </ul>
          )}
        </>
      )}

      {/* Analytics View */}
      {viewMode === "ANALYTICS" && <HabitsAnalyticsSection />}

      <Outlet />
    </div>
  );
}

export default HabitTemplateMainSectionChild;

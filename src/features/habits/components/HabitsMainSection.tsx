import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { Suspense, useEffect, useState, useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Outlet, useSearchParams, useLocation } from "react-router-dom";
import HabitItem from "@/features/habits/components/HabitItem";
import HabitStoriesTray from "@/features/habits/components/HabitStoriesTray";
import { UnderlineTabs, SegmentedToggle, type TabItem, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { FaLeaf, FaChartBar } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";
import { lazyPage } from "@/shared/utils/lazyPage";
import { whenSettled } from "@/shared/utils/whenSettled";

const HabitsAnalyticsSection = lazyPage(() => import("@/features/habits/components/HabitsAnalyticsSection"));

type ViewMode = "TRACKER" | "ANALYTICS";
type TabFilter = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";

const VIEW_OPTIONS: SegmentedToggleOption<ViewMode>[] = [
  { key: "TRACKER", label: "Habit Tracker", icon: <FaLeaf size={11} /> },
  { key: "ANALYTICS", label: "Analytics & Heatmaps", icon: <FaChartBar size={11} /> },
];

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
  const ensureUserHabit = useUserHabitDataStore((s) => s.ensureUserHabit);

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
    void ensureUserHabit();
  }, [ensureUserHabit]);

  useEffect(() => whenSettled(() => void HabitsAnalyticsSection.preload().catch(() => undefined)), []);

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
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-ui-border">
        <SegmentedToggle<ViewMode>
          options={VIEW_OPTIONS}
          activeKey={viewMode}
          onChange={setViewMode}
        />

        <span className="text-xs text-ui-text-muted">
          {habits.length} Active {habits.length === 1 ? "Habit" : "Habits"}
        </span>
      </div>

      {viewMode === "TRACKER" && (
        <>
          {habits.length > 0 && (
            <div className="pb-1 border-b border-ui-border/60">
              <HabitStoriesTray
                habits={habits}
                onLogHabit={(h) => {
                  if (activeTab !== "ALL" && h.target_type?.toUpperCase() !== activeTab) {
                    setActiveTab("ALL");
                  }
                  setTimeout(() => {
                    const el = document.getElementById(`habit-${h.template_id}`);
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "center" });
                      const logBtn = el.querySelector<HTMLButtonElement>("button");
                      if (logBtn) logBtn.click();
                    }
                  }, 50);
                }}
              />
            </div>
          )}

          <UnderlineTabs<TabFilter>
            tabs={tabsWithCounts}
            activeKey={activeTab}
            onChange={setActiveTab}
            bleed
            className="mb-1"
          />

          {loading && habits.length === 0 && (
            <SkeletonList count={4} lines={2} />
          )}
          {error && (
            <FailureInline bordered error={error} onRetry={() => void fetchUserHabit()} />
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center gap-2.5 border border-dashed border-ui-border rounded-2xl bg-ui-surface/40 my-2">
              <div className="w-10 h-10 rounded-xl bg-ui-surface-overlay/80 border border-ui-border flex items-center justify-center text-ui-accent">
                <FaLeaf size={15} />
              </div>
              <div className="flex flex-col gap-0.5 max-w-xs">
                <p className="text-xs font-semibold text-ui-text">
                  No {activeTab === "ALL" ? "" : activeTab.toLowerCase()} habits found
                </p>
                <p className="text-[11px] text-ui-text-muted">
                  Choose a template from the right sidebar to start tracking this routine.
                </p>
              </div>
            </div>
          )}
          {filtered.length > 0 && (
            <ul className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-2">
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

      {viewMode === "ANALYTICS" && (
        <Suspense fallback={<SkeletonList count={3} lines={2} />}>
          <HabitsAnalyticsSection />
        </Suspense>
      )}

      <Outlet />
    </div>
  );
}

export default HabitTemplateMainSectionChild;

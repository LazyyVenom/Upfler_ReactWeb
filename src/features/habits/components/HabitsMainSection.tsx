import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { Suspense, useEffect, useState, useMemo } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Outlet, useSearchParams, useLocation } from "react-router-dom";
import HabitItem from "@/features/habits/components/HabitItem";
import { UnderlineTabs, SegmentedToggle, type TabItem, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { FaLeaf, FaChartBar } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";
import { lazyPage } from "@/shared/utils/lazyPage";
import { whenSettled } from "@/shared/utils/whenSettled";

const HabitsAnalyticsSection = lazyPage(() => import("@/features/habits/components/HabitsAnalyticsSection"));

type ViewMode = "TRACKER" | "ANALYTICS";
type TabFilter = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";

const VIEW_OPTIONS: SegmentedToggleOption<ViewMode>[] = [
  { key: "TRACKER", label: "Habits", icon: <FaLeaf size={11} /> },
  { key: "ANALYTICS", label: "Analytics", icon: <FaChartBar size={11} /> },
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
      <div className="flex items-center pb-2 border-b border-ui-border">
        <SegmentedToggle<ViewMode>
          options={VIEW_OPTIONS}
          activeKey={viewMode}
          onChange={setViewMode}
        />
      </div>

      {viewMode === "TRACKER" && (
        <>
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
              <p className="text-xs font-semibold text-ui-text">
                No {activeTab === "ALL" ? "" : `${activeTab.toLowerCase()} `}habits yet
              </p>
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

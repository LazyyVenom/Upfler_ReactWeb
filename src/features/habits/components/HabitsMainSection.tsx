import { useEffect, useState } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Outlet } from "react-router-dom";
import HabitItem from "@/features/habits/components/HabitItem";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";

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
  const habits = user_habits ?? [];
  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  const filtered =
    activeTab === "ALL"
      ? habits
      : habits.filter((h) => h.target_type?.toUpperCase() === activeTab);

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
    <>
      {/* Reusable Underline Tab bar */}
      <UnderlineTabs<TabFilter>
        tabs={tabsWithCounts}
        activeKey={activeTab}
        onChange={setActiveTab}
        className="mb-4"
      />

      {loading && <div className="text-ui-text-muted">Loading progress...</div>}
      {error && (
        <div className="text-ui-danger">
          {typeof error === "string" ? error : JSON.stringify(error)}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="text-ui-text-muted">No habits found.</div>
      )}
      {!loading && !error && filtered.length > 0 && (
        <ul className="space-y-2">
          {filtered.map((habit) => (
            <HabitItem key={habit.template_id} habit={habit} />
          ))}
        </ul>
      )}
      <Outlet />
    </>
  );
}

export default HabitTemplateMainSectionChild;

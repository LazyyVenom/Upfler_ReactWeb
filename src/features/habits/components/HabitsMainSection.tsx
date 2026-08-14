import { useEffect, useState } from "react";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Outlet } from "react-router-dom";
import HabitItem from "@/features/habits/components/HabitItem";

type TabFilter = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";

const TABS: { label: string; value: TabFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Daily", value: "DAILY" },
  { label: "Weekly", value: "WEEKLY" },
  { label: "Monthly", value: "MONTHLY" },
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

  return (
    <>
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-ui-border mb-4">
        {TABS.map((tab) => {
          const count = countFor(tab.value);
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                isActive
                  ? "border-ui-bold text-ui-text"
                  : "border-transparent text-ui-text-muted hover:text-ui-text-secondary"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs leading-none px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? "bg-ui-bold text-ui-text-inverse"
                    : "bg-ui-active text-ui-text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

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

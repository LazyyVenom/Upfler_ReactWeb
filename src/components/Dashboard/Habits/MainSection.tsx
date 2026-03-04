import { useEffect, useState } from "react";
import { useUserHabitDataStore } from "../../../store/userHabitProgressStore";
import { Outlet } from "react-router-dom";
import HabitItem from "./HabitItem";

type TabFilter = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY";

const TABS: { label: string; value: TabFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Daily", value: "DAILY" },
  { label: "Weekly", value: "WEEKLY" },
  { label: "Monthly", value: "MONTHLY" },
];

function HabitTemplateMainSectionChild() {
  const { user_habits, loading, error, fetchUserHabit } =
    useUserHabitDataStore();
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
      <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-700 mb-4">
        {TABS.map((tab) => {
          const count = countFor(tab.value);
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                isActive
                  ? "border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs leading-none px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                    : "bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {loading && <div className="text-zinc-500">Loading progress...</div>}
      {error && (
        <div className="text-red-500">
          {typeof error === "string" ? error : JSON.stringify(error)}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="text-zinc-500">No habits found.</div>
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

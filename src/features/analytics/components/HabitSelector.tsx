import { useEffect, useMemo } from "react";
import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Dropdown, type DropdownOption } from "@/shared/components/Dropdown";
import { FaLeaf } from "react-icons/fa";

function HabitSelector() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const ensureUserHabit = useUserHabitDataStore((s) => s.ensureUserHabit);
  const habitsLoaded = useUserHabitDataStore((s) => s.loaded);
  const selectedHabitId = useAnalyticsStore((s) => s.selectedHabitId);
  const selectHabit = useAnalyticsStore((s) => s.selectHabit);

  useEffect(() => {
    void ensureUserHabit();
  }, [ensureUserHabit]);

  useEffect(() => {
    if (!habitsLoaded) return;
    if (user_habits.some((h) => h.template_id === selectedHabitId)) return;
    if (!selectedHabitId && user_habits.length === 0) return;
    selectHabit(user_habits[0]?.template_id ?? null);
  }, [habitsLoaded, user_habits, selectedHabitId, selectHabit]);

  const habitOptions: DropdownOption[] = useMemo(() => {
    return user_habits.map((habit) => ({
      value: habit.template_id,
      label: habit.name,
    }));
  }, [user_habits]);

  if (user_habits.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-ui-border bg-ui-surface-raised text-xs text-ui-text-muted">
        <FaLeaf className="text-ui-accent shrink-0" />
        <span>No habits adopted yet — go to Habits to get started</span>
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-[220px]">
      <Dropdown
        options={habitOptions}
        value={selectedHabitId ?? ""}
        onChange={(val) => selectHabit(val)}
        icon={<FaLeaf className="text-sm" />}
        placeholder="Select a habit..."
        className="w-full"
      />
    </div>
  );
}

export default HabitSelector;

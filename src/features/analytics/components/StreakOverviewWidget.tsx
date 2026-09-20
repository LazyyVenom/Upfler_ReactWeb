import { useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components";
import StreakBadge from "@/shared/components/Badge/StreakBadge";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { FaLeaf } from "react-icons/fa";

function StreakOverviewWidgetChild() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const selectedHabitId = useAnalyticsStore((s) => s.selectedHabitId);
  const selectHabit = useAnalyticsStore((s) => s.selectHabit);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  if (user_habits.length === 0) {
    return (
      <div className="flex items-center gap-2 text-xs text-ui-text-muted p-2">
        <FaLeaf className="text-ui-accent shrink-0" />
        <span>No habits adopted yet</span>
      </div>
    );
  }

  const sorted = [...user_habits].sort((a, b) => (b.streak ?? 0) - (a.streak ?? 0));

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {sorted.map((habit) => {
        const isSelected = habit.template_id === selectedHabitId;
        return (
          <CardItem
            key={habit.template_id}
            as="button"
            onClick={() => selectHabit(habit.template_id)}
            variant={isSelected ? "highlighted" : "default"}
            className="w-full flex items-center justify-between gap-2"
          >
            <span className={`text-xs font-semibold truncate ${isSelected ? "text-ui-accent" : "text-ui-text"}`}>
              {habit.name}
            </span>
            <StreakBadge streak={habit.streak} size="sm" showZero />
          </CardItem>
        );
      })}
    </div>
  );
}

function StreakOverviewWidget() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  return (
    <RightSideWrapper
      heading="Habit Streaks"
      count={user_habits.length > 0 ? user_habits.length : undefined}
      maxHeight="max-h-80"
    >
      <StreakOverviewWidgetChild />
    </RightSideWrapper>
  );
}

export default StreakOverviewWidget;

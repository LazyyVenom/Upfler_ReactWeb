import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { FocusSessionResponse, SessionCelebration } from "../types/focus";

export function buildCelebration(
  res: FocusSessionResponse,
): SessionCelebration | null {
  if (!res.habit_log_id) return null;
  const habit = useUserHabitDataStore
    .getState()
    .user_habits.find((h) => h.template_id === res.template_id);
  if (!habit) return null;
  return {
    habitName: habit.name,
    formattedAmount: `${res.logged_value} ${habit.unit_abbreviation ?? ""}`.trim(),
    rewards: res.rewards,
    timestamp: Date.now(),
  };
}

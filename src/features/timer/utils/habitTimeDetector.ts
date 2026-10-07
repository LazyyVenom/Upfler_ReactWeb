import type { UserHabitProgress } from "@/features/habits/types/habits";

const TIME_UNIT_PATTERNS = [
  /^(min|mins|minute|minutes)$/i,
  /^(h|hr|hrs|hour|hours)$/i,
  /^(s|sec|secs|second|seconds)$/i,
  /^(pomo|pomodoro|pomodoros|session|sessions|block|blocks)$/i,
];

function isTimeHabit(habit: UserHabitProgress): boolean {
  const labels = [habit.unit_name, habit.unit_abbreviation]
    .map((label) => (label ?? "").trim())
    .filter(Boolean);
  return TIME_UNIT_PATTERNS.some((pattern) =>
    labels.some((label) => pattern.test(label)),
  );
}

export function sortHabitsByTimeDetection(habits: UserHabitProgress[]): {
  detected: { habit: UserHabitProgress }[];
} {
  return {
    detected: habits.filter(isTimeHabit).map((habit) => ({ habit })),
  };
}

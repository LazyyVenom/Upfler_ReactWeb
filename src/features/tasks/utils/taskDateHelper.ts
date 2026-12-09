import { dateKeyInTimeZone, daysBetweenKeys } from "@/shared/utils/date";

interface DueDateStatus {
  label: string;
  shortLabel: string;
  isOverdue: boolean;
  isToday: boolean;
  statusClass: string;
}

export function dueDayOffset(due: Date, timeZone: string): number {
  return daysBetweenKeys(dateKeyInTimeZone(new Date(), timeZone), dateKeyInTimeZone(due, timeZone));
}

export function getDueDateStatus(
  end_time: string | null | undefined,
  isCompleted: boolean,
  timeZone: string
): DueDateStatus | null {
  if (!end_time) return null;
  const due = new Date(end_time);
  if (isNaN(due.getTime())) return null;

  const offset = dueDayOffset(due, timeZone);
  const isToday = offset === 0;
  const isTomorrow = offset === 1;
  const isOverdue = !isCompleted && offset < 0;

  const dateLabel = due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone,
  });
  let label = dateLabel;

  if (isCompleted) {
    if (isToday) {
      label = "Today";
    } else if (isTomorrow) {
      label = "Tomorrow";
    }
    return {
      label,
      shortLabel: label,
      isOverdue: false,
      isToday: false,
      statusClass: "text-ui-text-muted/60 bg-transparent border-transparent",
    };
  }

  if (isToday) {
    label = "Today";
  } else if (isTomorrow) {
    label = "Tomorrow";
  }
  const shortLabel = label;
  if (isOverdue) {
    label = `Overdue (${dateLabel})`;
  }

  let statusClass =
    "text-ui-text-muted bg-ui-surface border-ui-border";
  if (isOverdue) {
    statusClass = "text-ui-danger bg-ui-danger/10 border-ui-danger/25 font-semibold";
  } else if (isToday) {
    statusClass = "text-ui-accent bg-ui-accent/10 border-ui-accent/25 font-semibold";
  }

  return { label, shortLabel, isOverdue, isToday, statusClass };
}

interface TaskDates {
  end_time?: string | null;
  created_at?: string;
  completed?: boolean;
}

export function isTodayTask(task: TaskDates, timeZone: string): boolean {
  const ref = task.end_time ?? task.created_at;
  if (!ref) return false;
  return dueDayOffset(new Date(ref), timeZone) === 0;
}

export function isOverdueTask(task: TaskDates, timeZone: string): boolean {
  if (task.completed || !task.end_time) return false;
  return dueDayOffset(new Date(task.end_time), timeZone) < 0;
}

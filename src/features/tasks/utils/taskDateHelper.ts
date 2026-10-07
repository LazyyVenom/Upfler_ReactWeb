export interface DueDateStatus {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
  statusClass: string;
}

export function getDueDateStatus(
  end_time?: string | null,
  isCompleted: boolean = false
): DueDateStatus | null {
  if (!end_time) return null;
  const due = new Date(end_time);
  if (isNaN(due.getTime())) return null;

  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  const tomorrowEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    23,
    59,
    59,
    999
  );

  const isToday = due >= todayStart && due <= todayEnd;
  const isTomorrow = due > todayEnd && due <= tomorrowEnd;
  const isOverdue = !isCompleted && due < todayStart;

  let label = due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  if (isCompleted) {
    if (isToday) {
      label = "Today";
    } else if (isTomorrow) {
      label = "Tomorrow";
    }
    return {
      label,
      isOverdue: false,
      isToday: false,
      statusClass: "text-ui-text-muted/60 bg-transparent border-transparent",
    };
  }

  if (isToday) {
    label = "Today";
  } else if (isTomorrow) {
    label = "Tomorrow";
  } else if (isOverdue) {
    label = `Overdue (${due.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })})`;
  }

  let statusClass =
    "text-ui-text-muted bg-ui-surface border-ui-border";
  if (isOverdue) {
    statusClass = "text-ui-danger bg-ui-danger/10 border-ui-danger/25 font-semibold";
  } else if (isToday) {
    statusClass = "text-ui-accent bg-ui-accent/10 border-ui-accent/25 font-semibold";
  }

  return { label, isOverdue, isToday, statusClass };
}

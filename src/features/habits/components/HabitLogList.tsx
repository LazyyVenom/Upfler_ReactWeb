import React, { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { track } from "@/lib/analytics";
import {
  deleteHabitLog,
  listHabitLogs,
  type HabitLogListItem,
} from "../services/habitLogsApi";
import { useUserHabitDataStore } from "../store/userHabitProgressStore";
import { getApiError } from "@/core/api/errors";
import { shiftDateKey } from "@/shared/utils/date";
import { profileDateKey, useProfileTimeZone } from "@/features/profile/utils/profileDate";
import { formatAmount } from "@/shared/utils/number";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { unitLabel } from "@/shared/utils/plural";

interface HabitLogListProps {
  templateId: string;
  unitAbbreviation: string | null;
  days: number;
}

function formatLogDate(key: string, today: string): string {
  if (key === today) return "Today";
  if (key === shiftDateKey(today, -1)) return "Yesterday";
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export const HabitLogList: React.FC<HabitLogListProps> = ({
  templateId,
  unitAbbreviation,
  days,
}) => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const timeZone = useProfileTimeZone();

  const today = profileDateKey(new Date(), timeZone);

  const [logs, setLogs] = useState<HabitLogListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadFailure, setLoadFailure] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHabitLogs({
      template_id: templateId,
      from_date: shiftDateKey(today, 1 - days),
      to_date: today,
    })
      .then((data) => {
        if (cancelled) return;
        setLogs(data);
        setLoadFailure(null);
      })
      .catch((err) => {
        if (!cancelled) setLoadFailure(failureKindFromError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [templateId, days, userHabits, today, attempt]);

  const handleDelete = async (logId: string) => {
    if (deletingId) return;
    setDeletingId(logId);
    setError(null);
    try {
      await deleteHabitLog(logId);
      track("habit_log_undone", { template_id: templateId });
      setLogs((prev) => prev?.filter((l) => l.id !== logId) ?? null);
      void fetchUserHabit();
    } catch (err) {
      setError(getApiError(err, "Failed to delete log"));
    } finally {
      setDeletingId(null);
    }
  };

  if (loadFailure && !logs) {
    return (
      <FailureInline
        compact
        bordered
        kind={loadFailure}
        onRetry={() => setAttempt((n) => n + 1)}
      />
    );
  }
  if (!logs || logs.length === 0) return null;

  return (
    <ul className="flex flex-col divide-y divide-ui-border/60">
      {error && <li className="py-2 text-xs text-ui-danger">{error}</li>}
      {logs.map((log) => (
        <li key={log.id} className="flex items-center gap-4 min-h-11 text-sm">
          <span className="w-20 shrink-0 text-ui-text-muted">
            {formatLogDate(log.date, today)}
          </span>
          <span className="shrink-0 font-semibold text-ui-text">
            {formatAmount(log.value)} {unitLabel(log.value, unitAbbreviation)}
          </span>
          <span className="flex-1 min-w-0 truncate text-ui-text-muted" title={log.log_note ?? undefined}>
            {log.log_note}
          </span>
          <button
            type="button"
            onClick={() => void handleDelete(log.id)}
            disabled={deletingId !== null}
            title="Delete log"
            aria-label="Delete log"
            className="size-11 lg:size-8 -mr-3.5 lg:-mr-2 flex items-center justify-center rounded-lg text-ui-text-muted/70 hover:text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <FaTrash size={11} />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default HabitLogList;

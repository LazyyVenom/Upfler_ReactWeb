import React, { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { track } from "@/lib/analytics";
import {
  deleteHabitLog,
  listHabitLogs,
  type HabitLogListItem,
} from "../services/habitLogsApi";
import { useUserHabitDataStore } from "../store/userHabitProgressStore";
import { CardItem } from "@/shared/components/Card";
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

function formatLogDate(key: string): string {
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

  const [logs, setLogs] = useState<HabitLogListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadFailure, setLoadFailure] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const today = profileDateKey(new Date(), timeZone);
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
  }, [templateId, days, userHabits, timeZone, attempt]);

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
    <ul className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-1.5">
      {error && <li className="text-xs text-ui-danger">{error}</li>}
      {logs.map((log) => (
        <CardItem
          key={log.id}
          as="li"
          size="sm"
          className="flex items-center justify-between gap-3 max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none max-lg:px-0 max-lg:py-0.5"
        >
          <div className="flex items-center gap-3 min-w-0 text-xs">
            <span className="text-ui-text-muted tabular-nums shrink-0 w-14">
              {formatLogDate(log.date)}
            </span>
            <span className="font-semibold text-ui-text tabular-nums shrink-0">
              {formatAmount(log.value)} {unitLabel(log.value, unitAbbreviation)}
            </span>
            {log.log_note && (
              <span className="text-ui-text-muted truncate" title={log.log_note}>
                {log.log_note}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleDelete(log.id)}
            disabled={deletingId !== null}
            title="Delete log"
            aria-label="Delete log"
            className="w-10 h-10 -mr-3 flex items-center justify-center lg:w-auto lg:h-auto lg:mr-0 lg:p-1 text-ui-text-muted hover:text-ui-danger transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <FaTrash size={10} />
          </button>
        </CardItem>
      ))}
    </ul>
  );
};

export default HabitLogList;

import React, { useState, useMemo } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components/Card";
import {
  useTimerHistoryStore,
  type TimerHistoryRecord,
} from "../store/timerHistoryStore";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { FaClock, FaStopwatch, FaHistory, FaTrash } from "react-icons/fa";

type HistoryFilter = "ALL" | "TIMER" | "STOPWATCH";

const formatDuration = (totalSeconds: number): string => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  if (h > 0) {
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  if (m > 0) {
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  return `${s}s`;
};

const formatTimeAgo = (isoString: string): string => {
  const diffSec = Math.floor(
    (Date.now() - new Date(isoString).getTime()) / 1000
  );

  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 172800) return "Yesterday";
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

export const TimerHistoryWidget: React.FC = () => {
  const records = useTimerHistoryStore((s) => s.records);
  const deleteRecord = useTimerHistoryStore((s) => s.deleteRecord);
  const clearHistory = useTimerHistoryStore((s) => s.clearHistory);

  const [filter, setFilter] = useState<HistoryFilter>("ALL");

  const filteredRecords = useMemo(() => {
    if (filter === "TIMER") {
      return records.filter((r) => r.type === "timer");
    }
    if (filter === "STOPWATCH") {
      return records.filter((r) => r.type === "stopwatch");
    }
    return records;
  }, [records, filter]);

  return (
    <RightSideWrapper
      heading="Session History"
      count={records.length > 0 ? `${records.length}` : undefined}
      maxHeight="max-h-80"
    >
      <div className="flex flex-col gap-2.5 w-full">
        {/* Top Controls: Filter Pills & Clear Button */}
        {records.length > 0 && (
          <div className="flex items-center justify-between gap-1 border-b border-ui-border/60 pb-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { key: "ALL", label: "All" },
                  { key: "TIMER", label: "Timer" },
                  { key: "STOPWATCH", label: "Stopwatch" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    filter === tab.key
                      ? "bg-ui-surface-overlay text-ui-text font-bold shadow-2xs"
                      : "text-ui-text-muted hover:text-ui-text"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={clearHistory}
              className="text-[10px] text-ui-text-muted hover:text-ui-danger transition-colors cursor-pointer"
              title="Clear all session history"
            >
              Clear
            </button>
          </div>
        )}

        {/* List of Sessions */}
        {filteredRecords.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-ui-border text-center flex flex-col items-center gap-1.5 text-xs text-ui-text-muted">
            <FaHistory size={13} className="text-ui-text-muted/60" />
            <span>
              {records.length === 0
                ? "No saved sessions yet."
                : `No ${filter.toLowerCase()} runs found.`}
            </span>
            <span className="text-[11px]">
              {records.length === 0
                ? "Completed timer runs and stopwatch sessions will be saved here."
                : "Try selecting another filter."}
            </span>
          </div>
        ) : (
          filteredRecords.map((item: TimerHistoryRecord) => {
            const isTimer = item.type === "timer";
            const AttachedIcon = item.habitName
              ? getHabitIconComponent(item.habitName)
              : null;

            return (
              <CardItem
                key={item.id}
                size="sm"
                className="flex items-center justify-between gap-2.5 p-2 rounded-xl group relative transition-all"
              >
                {/* Left: Mode Icon + Title & Time */}
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                      isTimer
                        ? "bg-ui-accent/10 border-ui-accent/20 text-ui-accent"
                        : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    }`}
                    title={isTimer ? "Focus Timer" : "Stopwatch"}
                  >
                    {isTimer ? (
                      <FaClock size={11} />
                    ) : (
                      <FaStopwatch size={11} />
                    )}
                  </div>

                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {AttachedIcon && (
                        <AttachedIcon
                          size={11}
                          className="shrink-0 text-ui-accent"
                        />
                      )}
                      <span
                        className="text-xs font-semibold text-ui-text truncate"
                        title={
                          item.habitName ||
                          (isTimer ? "Focus Session" : "Stopwatch Run")
                        }
                      >
                        {item.habitName ||
                          (isTimer ? "Focus Session" : "Stopwatch Run")}
                      </span>
                    </div>

                    <span className="text-[10px] text-ui-text-muted tabular-nums">
                      {formatTimeAgo(item.completedAt)}
                    </span>
                  </div>
                </div>

                {/* Right: Duration Pill & Delete Action on Hover */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-ui-surface-overlay border border-ui-border text-ui-text tabular-nums">
                    {formatDuration(item.durationSeconds)}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecord(item.id);
                    }}
                    title="Delete record"
                    className="opacity-0 group-hover:opacity-100 p-1 text-ui-text-muted hover:text-ui-danger rounded transition-all cursor-pointer"
                  >
                    <FaTrash size={9} />
                  </button>
                </div>
              </CardItem>
            );
          })
        )}
      </div>
    </RightSideWrapper>
  );
};

export default TimerHistoryWidget;

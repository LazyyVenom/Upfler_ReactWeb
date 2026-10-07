import React, { useEffect, useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import {
  useCustomProgressStore,
  COLOR_THEMES,
  formatProgressDisplay,
  type CustomProgressItem,
} from "@/features/analytics/store/customProgressStore";
import { FaPlus, FaTrash, FaEdit, FaCheck, FaHistory } from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";

function formatTimeAgo(iso: string, now: number) {
  const d = new Date(iso);
  const diffSec = Math.floor((now - d.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

interface LogCustomProgressModalProps {
  item: CustomProgressItem | null;
  onClose: () => void;
  onEditItem?: (item: CustomProgressItem) => void;
}

export const LogCustomProgressModal: React.FC<LogCustomProgressModalProps> = ({
  item: itemProp,
  onClose,
  onEditItem,
}) => {
  const liveItem = useCustomProgressStore((s) =>
    s.items.find((i) => i.id === itemProp?.id),
  );
  const item = liveItem ?? itemProp;
  const itemId = itemProp?.id;
  const history = useCustomProgressStore((s) =>
    itemId ? s.entriesById[itemId] : undefined,
  );
  const fetchEntries = useCustomProgressStore((s) => s.fetchEntries);
  const clearError = useCustomProgressStore((s) => s.clearError);
  const storeError = useCustomProgressStore((s) => s.error);

  const addProgress = useCustomProgressStore((s) => s.addProgress);
  const setCurrentValue = useCustomProgressStore((s) => s.setCurrentValue);
  const deleteItem = useCustomProgressStore((s) => s.deleteItem);
  const deleteLog = useCustomProgressStore((s) => s.deleteLog);

  const [mode, setMode] = useState<"add" | "set">("add");
  const [addAmount, setAddAmount] = useState("");
  const [exactValue, setExactValue] = useState(item ? String(item.currentValue) : "0");
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const handle = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(handle);
  }, []);

  useEffect(() => {
    clearError();
    if (itemId) void fetchEntries(itemId);
  }, [itemId, fetchEntries, clearError]);

  if (!item) return null;

  const activeThemeDef = COLOR_THEMES[item.colorTheme] || COLOR_THEMES.emerald;
  const { valueDisplay, percentage, percentageDisplay } = formatProgressDisplay(item);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleQuickAdd = async (amount: number) => {
    if (!(await addProgress(item.id, amount, note))) return;
    setNote("");
    showToast(`Added +${formatAmount(amount)} ${item.unit || ""}`);
  };

  const submitForm = async () => {
    if (mode === "add") {
      const num = parseFloat(addAmount);
      if (!isNaN(num) && num !== 0) {
        if (!(await addProgress(item.id, num, note))) return;
        setAddAmount("");
        setNote("");
        showToast(`Added +${formatAmount(num)} ${item.unit || ""}`);
      }
    } else {
      const num = parseFloat(exactValue);
      if (!isNaN(num)) {
        if (!(await setCurrentValue(item.id, Math.max(0, num), note))) return;
        setNote("");
        showToast(`Updated to ${formatAmount(num)} ${item.unit || ""}`);
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTracker = async () => {
    if (await deleteItem(item.id)) onClose();
  };

  const step = item.step || 1;
  const quickChips = [step, step * 2, step * 5, step * 10];

  return (
    <Modal
      onClose={onClose}
      label={`Log Progress: ${item.title}`}
      className="max-w-lg w-full"
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activeThemeDef.hex }}
              />
              <h2 className="text-base font-bold text-ui-text truncate">
                {item.title}
              </h2>
            </div>
            <p className="text-xs text-ui-text-muted mt-0.5">
              Keep adding whenever you make progress at different times.
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onEditItem && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditItem(item);
                }}
                className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
                title="Edit tracker details"
              >
                <FaEdit size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmDelete(!confirmDelete)}
              className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-danger hover:bg-ui-danger/10 transition-colors cursor-pointer"
              title="Delete tracker"
            >
              <FaTrash size={12} />
            </button>
          </div>
        </div>

        {confirmDelete && (
          <div className="p-3 rounded-xl border border-ui-danger/30 bg-ui-danger/10 flex items-center justify-between gap-2">
            <span className="text-xs text-ui-danger font-medium">
              Delete "{item.title}" and its logs?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 rounded-lg text-xs font-semibold bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTracker}
                className="px-2 py-1 rounded-lg text-xs font-semibold bg-ui-danger text-ui-text-inverse hover:bg-ui-danger/90 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}

        <div className="relative w-full rounded-xl border border-ui-border bg-ui-surface p-3 flex flex-col gap-1.5 shadow-2xs overflow-hidden">
          {percentage > 0 && (
            <div
              className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out pointer-events-none ${activeThemeDef.bgTint}`}
              style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
            />
          )}
          <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeThemeDef.dotColor}`}
              />
              <span className="text-xs font-semibold text-ui-text truncate">
                {item.title}
              </span>
              {percentage >= 100 && (
                <FaCheck
                  size={9}
                  className="text-ui-accent shrink-0"
                  title="Goal reached!"
                />
              )}
            </div>
            <span
              className={`text-xs font-bold tabular-nums shrink-0 ${activeThemeDef.textColor}`}
            >
              {percentageDisplay}
            </span>
          </div>

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="flex-1 bg-ui-surface-overlay/80 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${activeThemeDef.barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-ui-text-muted tabular-nums shrink-0 leading-none">
              {valueDisplay}
            </span>
          </div>
        </div>

        {storeError && (
          <div className="px-3 py-1.5 rounded-lg bg-ui-danger/10 border border-ui-danger/30 text-ui-danger text-xs">
            {storeError}
          </div>
        )}

        {toastMessage && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ui-accent/15 border border-ui-accent/30 text-ui-accent text-xs font-medium">
            <FaCheck size={11} />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-ui-text">
            Quick Add Progress
          </label>
          <div className="grid grid-cols-4 gap-2">
            {quickChips.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAdd(val)}
                className="py-2 px-2.5 rounded-xl border border-ui-border bg-ui-surface hover:border-ui-accent hover:bg-ui-accent/10 text-ui-text hover:text-ui-accent font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs hover:scale-[1.02]"
              >
                <FaPlus size={9} className="text-ui-accent" />
                <span>
                  {formatAmount(val)} {item.unit}
                </span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-2.5 p-3 rounded-xl border border-ui-border bg-ui-surface-raised">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 bg-ui-surface-overlay/80 p-0.5 rounded-lg border border-ui-border">
              <button
                type="button"
                onClick={() => setMode("add")}
                className={`px-2 py-0.5 text-xs rounded font-semibold cursor-pointer transition-colors ${
                  mode === "add"
                    ? "bg-ui-surface text-ui-text shadow-2xs"
                    : "text-ui-text-muted hover:text-ui-text"
                }`}
              >
                Add Increment (+)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("set");
                  setExactValue(String(item.currentValue));
                }}
                className={`px-2 py-0.5 text-xs rounded font-semibold cursor-pointer transition-colors ${
                  mode === "set"
                    ? "bg-ui-surface text-ui-text shadow-2xs"
                    : "text-ui-text-muted hover:text-ui-text"
                }`}
              >
                Set Total (=)
              </button>
            </div>
            {onEditItem ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditItem(item);
                }}
                className="text-[11px] text-ui-text-muted hover:text-ui-accent flex items-center gap-1 cursor-pointer transition-colors"
                title="Change unit or settings"
              >
                <span>Unit: <strong className="text-ui-text underline decoration-dotted">{item.unit || "units"}</strong></span>
                <FaEdit size={10} className="text-ui-accent" />
              </button>
            ) : (
              <span className="text-[11px] text-ui-text-muted">
                Unit: <strong className="text-ui-text">{item.unit || "units"}</strong>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {mode === "add" ? (
              <input
                type="number"
                step="any"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder={`Amount to add (e.g. ${item.step || 1})`}
                className="w-full px-3 py-2 text-sm rounded-lg border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent"
              />
            ) : (
              <input
                type="number"
                step="any"
                value={exactValue}
                onChange={(e) => setExactValue(e.target.value)}
                placeholder="New total value"
                className="w-full px-3 py-2 text-sm rounded-lg border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent"
              />
            )}

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional reflection or note..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent"
            />
          </div>

          <Button type="submit" variant="primary" size="sm" fullWidth isLoading={submitting}>
            {mode === "add" ? "Log Progress Update" : "Update Total"}
          </Button>
        </form>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ui-text flex items-center gap-1.5">
              <FaHistory size={11} className="text-ui-text-muted" />
              <span>Progress History</span>
              {history && history.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-ui-surface-overlay text-ui-text-muted font-bold">
                  {history.length}
                </span>
              )}
            </span>
          </div>

          {!history ? (
            <div className="p-3 rounded-xl border border-dashed border-ui-border text-center text-xs text-ui-text-muted">
              Loading...
            </div>
          ) : history.length === 0 ? (
            <div className="p-3 rounded-xl border border-dashed border-ui-border text-center text-xs text-ui-text-muted">
              No progress logs yet
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
              {history.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg border border-ui-border/70 bg-ui-surface text-xs hover:border-ui-border transition-colors group"
                >
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-ui-accent">
                        {log.amount >= 0 ? "+" : ""}{formatAmount(log.amount)} {item.unit}
                      </span>
                      <span className="text-[10px] text-ui-text-muted">
                        &middot; {formatTimeAgo(log.timestamp, now)}
                      </span>
                    </div>
                    {log.note && (
                      <span className="text-[11px] text-ui-text-secondary truncate mt-0.5">
                        "{log.note}"
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteLog(item.id, log.id)}
                    className="p-1 text-ui-text-muted/60 hover:text-ui-danger transition-all cursor-pointer"
                    title="Undo this log"
                  >
                    <FaTrash size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-ui-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default LogCustomProgressModal;

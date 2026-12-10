import { useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import { reportApi } from "../services/moderationApi";
import {
  REPORT_DETAILS_MAX,
  REPORT_REASONS,
  type ReportReason,
  type ReportTarget,
} from "../types/moderation";

const REPORT_TITLES: Record<ReportTarget["kind"], string> = {
  post: "Report post",
  comment: "Report comment",
  user: "Report user",
};

interface ReportDialogProps {
  target: ReportTarget;
  onClose: () => void;
}

function ReportDialog({ target, onClose }: ReportDialogProps) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || busy) return;
    setBusy(true);
    setError(null);
    const trimmed = details.trim();
    try {
      await reportApi(target, trimmed ? { reason, details: trimmed } : { reason });
      useToastStore
        .getState()
        .push({ text: "Thanks — we'll review this within 24 hours" });
      onClose();
    } catch (err) {
      setError(getApiError(err, "Could not send report"));
      setBusy(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      title={REPORT_TITLES[target.kind]}
      headerClassName="mb-4"
      className="max-w-md w-full text-left"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-1.5">
          <legend className="sr-only">Reason</legend>
          {REPORT_REASONS.map((option) => {
            const selected = option.value === reason;
            return (
              <label
                key={option.value}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-sm cursor-pointer transition-colors ${
                  selected
                    ? "border-ui-accent bg-ui-accent/10 text-ui-text"
                    : "border-ui-border bg-ui-surface text-ui-text hover:bg-ui-hover"
                }`}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={option.value}
                  checked={selected}
                  onChange={() => setReason(option.value)}
                  className="accent-ui-accent"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value.slice(0, REPORT_DETAILS_MAX))}
            maxLength={REPORT_DETAILS_MAX}
            placeholder="Add details (optional)"
            aria-label="Details"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors resize-none leading-relaxed"
          />
          <span className="self-end text-[11px] text-ui-text-muted tabular-nums">
            {details.length}/{REPORT_DETAILS_MAX}
          </span>
        </div>

        {error && <div className="text-ui-danger text-xs">{error}</div>}

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" size="sm" isLoading={busy} disabled={!reason}>
            Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default ReportDialog;

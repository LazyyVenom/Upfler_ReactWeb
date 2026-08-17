import React from "react";
import { Link } from "react-router-dom";
import {
  FaFire,
  FaLightbulb,
  FaBullseye,
  FaCheckSquare,
} from "react-icons/fa";
import type { PostAttachment } from "../types/feed";

export const ATTACHMENT_BASE_CLASS =
  "rounded-2xl border border-ui-border bg-ui-surface-inset hover:border-ui-border-bold p-4 flex flex-col gap-2 transition-colors";

interface PostAttachmentCardProps {
  attachment: PostAttachment;
}

export const PostAttachmentCard: React.FC<PostAttachmentCardProps> = ({
  attachment,
}) => {
  const { attachment_type, snapshot_data, habit_log_id } = attachment;

  if (attachment_type === "HABIT_LOG") {
    const val = snapshot_data?.logged_value || 0;
    const tgt = snapshot_data?.target_value || 0;
    const percent = tgt > 0 ? Math.min(Math.round((val / tgt) * 100), 100) : 0;
    const isComplete = percent >= 100;
    const habitId = habit_log_id || snapshot_data?.habit_id;

    return (
      <div className={ATTACHMENT_BASE_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            {snapshot_data?.habit_name && (
              <Link
                to={habitId ? `/h/${habitId}` : "/habits"}
                className="font-semibold text-ui-text text-sm leading-tight truncate hover:text-ui-accent transition-colors cursor-pointer"
              >
                {snapshot_data.habit_name}
              </Link>
            )}
            {snapshot_data?.streak_days !== undefined && snapshot_data.streak_days > 0 && (
              <span
                title={`${snapshot_data.streak_days} Day Streak`}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-500 leading-none shrink-0"
              >
                <FaFire size={11} />
                <span>{snapshot_data.streak_days}</span>
              </span>
            )}
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-md shrink-0 ${
              isComplete
                ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                : "bg-ui-surface-raised border border-ui-border text-ui-text-muted"
            }`}
          >
            {isComplete ? "Done" : `${percent}%`}
          </span>
        </div>

        {/* Progress bar */}
        <div>
          <div className="w-full bg-ui-surface-raised rounded-full h-2 my-1 overflow-hidden border border-ui-border">
            <div
              className="h-full rounded-full transition-all duration-300 bg-ui-accent"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-ui-text-muted font-medium">
            <span>
              {val} {snapshot_data?.unit || ""}
            </span>
            <span>
              {tgt} {snapshot_data?.unit || ""}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (attachment_type === "LEARNING") {
    return (
      <div className={ATTACHMENT_BASE_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-ui-surface-raised border border-ui-border flex items-center justify-center text-amber-500 shrink-0">
              <FaLightbulb size={12} />
            </div>
            <span className="font-semibold text-ui-text text-sm leading-tight truncate">
              {snapshot_data?.title || "Key Principle"}
            </span>
          </div>
          {snapshot_data?.category && (
            <span className="text-xs px-2 py-0.5 rounded-md bg-ui-surface-raised text-ui-text-muted border border-ui-border shrink-0 font-medium">
              #{snapshot_data.category}
            </span>
          )}
        </div>
        <p className="italic text-sm text-ui-text-secondary leading-relaxed pl-2.5 border-l-2 border-ui-border-bold mt-1">
          "{snapshot_data?.takeaway}"
        </p>
      </div>
    );
  }

  if (attachment_type === "GOAL") {
    return (
      <div className={ATTACHMENT_BASE_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-ui-surface-raised border border-ui-border flex items-center justify-center text-ui-accent shrink-0">
              <FaBullseye size={12} />
            </div>
            <span className="font-semibold text-ui-text text-sm leading-tight truncate">
              {snapshot_data?.title || "Goal Milestone"}
            </span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-ui-surface-raised border border-ui-border text-ui-text-muted shrink-0">
            Milestone
          </span>
        </div>
      </div>
    );
  }

  if (attachment_type === "TASK") {
    return (
      <div className={ATTACHMENT_BASE_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-ui-surface-raised border border-ui-border flex items-center justify-center text-ui-accent shrink-0">
              <FaCheckSquare size={12} />
            </div>
            <span className="font-semibold text-ui-text text-sm leading-tight truncate">
              {snapshot_data?.title || "Completed Task"}
            </span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-ui-surface-raised border border-ui-border text-ui-text-muted shrink-0">
            Task Done
          </span>
        </div>
      </div>
    );
  }

  return null;
};

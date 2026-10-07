import React from "react";
import { Link } from "react-router-dom";
import {
  FaLightbulb,
  FaTrophy,
  FaCheckSquare,
  FaCheck,
} from "react-icons/fa";
import { StreakBadge, Badge } from "@/shared/components/Badge";
import { CardItem } from "@/shared/components/Card";
import { ProgressCapsule } from "@/shared/components/Progress";
import type { PostAttachment } from "../types/feed";
import { formatAmount } from "@/shared/utils/number";

export const ATTACHMENT_BASE_CLASS =
  "rounded-xl border border-ui-border/70 bg-ui-surface/60 hover:bg-ui-hover/60 hover:border-ui-border-bold px-3 py-2 flex flex-col gap-2 transition-all shadow-2xs";

interface PostAttachmentCardProps {
  attachment: PostAttachment;
}

export const PostAttachmentCard: React.FC<PostAttachmentCardProps> = ({
  attachment,
}) => {
  const { attachment_type, snapshot_data } = attachment;

  if (attachment_type === "HABIT_LOG") {
    const val = snapshot_data?.logged_value || 0;
    const tgt = snapshot_data?.target_value || 0;
    const isComplete = tgt > 0 && val >= tgt;
    const habitId = snapshot_data?.habit_id;

    return (
      <CardItem
        variant={isComplete ? "completed" : "default"}
        className="flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {snapshot_data?.habit_name && (
              <Link
                to={habitId ? `/h/${habitId}` : "/habits"}
                className="font-semibold text-ui-text text-xs leading-tight truncate hover:text-ui-accent transition-colors cursor-pointer"
              >
                {snapshot_data.habit_name}
              </Link>
            )}
            <StreakBadge streak={snapshot_data?.streak_days} size="xs" />
          </div>
          {isComplete && (
            <FaCheck size={10} className="text-ui-accent shrink-0" title="Completed" />
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex-1">
            <ProgressCapsule value={val} max={tgt} size="sm" />
          </div>
          <div className="text-xs text-ui-text-muted font-medium tabular-nums shrink-0 leading-none">
            <span className="text-ui-text font-semibold">{formatAmount(val)}</span>/{formatAmount(tgt)} {snapshot_data?.unit || ""}
          </div>
        </div>
      </CardItem>
    );
  }

  if (attachment_type === "LEARNING") {
    return (
      <CardItem className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FaLightbulb size={12} className="text-ui-accent shrink-0" />
            <span className="font-semibold text-ui-text text-xs leading-tight truncate">
              {snapshot_data?.title || "Key Principle"}
            </span>
          </div>
          {snapshot_data?.category && (
            <Badge variant="default" size="xs">
              #{snapshot_data.category}
            </Badge>
          )}
        </div>
        <p className="italic text-xs text-ui-text-secondary leading-relaxed pl-2.5 border-l-2 border-ui-border-bold mt-0.5">
          "{snapshot_data?.takeaway}"
        </p>
      </CardItem>
    );
  }

  if (attachment_type === "GOAL") {
    return (
      <CardItem className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <FaTrophy size={12} className="text-ui-accent shrink-0" />
          <span className="font-semibold text-ui-text text-xs leading-tight truncate">
            {snapshot_data?.title || "Goal Milestone"}
          </span>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 bg-ui-accent/15 text-ui-accent border border-ui-accent/30">
          Milestone
        </span>
      </CardItem>
    );
  }

  if (attachment_type === "TASK") {
    return (
      <CardItem className="flex items-center gap-2.5 min-w-0">
        <FaCheckSquare size={13} className="text-ui-accent shrink-0" />
        <span className="font-semibold text-ui-text text-xs leading-tight truncate">
          {snapshot_data?.title || "Completed Task"}
        </span>
      </CardItem>
    );
  }

  return null;
};

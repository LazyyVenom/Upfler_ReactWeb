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
import { unitLabel } from "@/shared/utils/plural";

interface PostAttachmentCardProps {
  attachment: PostAttachment;
  authorUsername: string;
  isOwn: boolean;
}

export const PostAttachmentCard: React.FC<PostAttachmentCardProps> = ({
  attachment,
  authorUsername,
  isOwn,
}) => {
  const { attachment_type, snapshot_data } = attachment;
  const authorLink = `/u/${authorUsername}`;

  if (attachment_type === "HABIT_LOG") {
    const rawVal =
      snapshot_data?.logged_value ??
      (snapshot_data as { value?: number } | undefined)?.value ??
      0;
    const val = Number(rawVal) || 0;
    const rawTgt = snapshot_data?.target_value ?? 0;
    const tgt = Number(rawTgt) || 0;
    const isComplete = tgt > 0 ? val >= tgt : val > 0;
    const habitId =
      snapshot_data?.habit_id ||
      (snapshot_data as { template_id?: string } | undefined)?.template_id;
    const habitLink = habitId ? `/u/${authorUsername}/h/${habitId}` : authorLink;
    const habitName = snapshot_data?.habit_name || "Habit Log";
    const unit = snapshot_data?.unit || "";

    return (
      <Link to={habitLink} className="block group cursor-pointer">
        <CardItem
          variant={isComplete ? "completed" : "default"}
          className="flex flex-col gap-2 group-hover:border-ui-border-bold transition-all"
        >
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="font-semibold text-ui-text text-xs leading-tight truncate group-hover:text-ui-accent transition-colors">
                {habitName}
              </span>
              <StreakBadge streak={snapshot_data?.streak_days} size="xs" />
            </div>
            {isComplete && (
              <FaCheck
                size={10}
                className="text-ui-accent shrink-0"
                title="Completed"
              />
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1">
              <ProgressCapsule
                value={tgt > 0 ? val : val > 0 ? 1 : 0}
                max={tgt > 0 ? tgt : 1}
                size="sm"
              />
            </div>
            <div className="text-xs text-ui-text-muted font-medium tabular-nums shrink-0 leading-none">
              {tgt > 0 ? (
                <>
                  <span className="text-ui-text font-semibold">
                    {formatAmount(val)}
                  </span>
                  /{formatAmount(tgt)} {unitLabel(tgt, unit)}
                </>
              ) : (
                <>
                  <span className="text-ui-text font-semibold">
                    {formatAmount(val)}
                  </span>{" "}
                  {unitLabel(val, unit) || (val > 0 ? "logged" : "")}
                </>
              )}
            </div>
          </div>
        </CardItem>
      </Link>
    );
  }

  if (attachment_type === "LEARNING") {
    const learningLink = attachment.learning_id
      ? `/l/${attachment.learning_id}`
      : isOwn
        ? "/learnings"
        : authorLink;
    return (
      <Link to={learningLink} className="block group cursor-pointer">
        <CardItem className="flex flex-col gap-1.5 group-hover:border-ui-border-bold transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FaLightbulb size={12} className="text-ui-accent shrink-0" />
              <span className="font-semibold text-ui-text text-xs leading-tight truncate group-hover:text-ui-accent transition-colors">
                {snapshot_data?.title || "Key Principle"}
              </span>
            </div>
            {snapshot_data?.category && (
              <Badge variant="default" size="xs">
                #{snapshot_data.category}
              </Badge>
            )}
          </div>
          {snapshot_data?.takeaway?.trim() && (
            <p className="ph-no-capture italic text-xs text-ui-text-secondary leading-relaxed pl-2.5 border-l-2 border-ui-border-bold mt-0.5">
              "{snapshot_data.takeaway}"
            </p>
          )}
        </CardItem>
      </Link>
    );
  }

  if (attachment_type === "GOAL") {
    return (
      <Link to={isOwn ? "/you" : authorLink} className="block group cursor-pointer">
        <CardItem className="flex items-center justify-between group-hover:border-ui-border-bold transition-all">
          <div className="flex items-center gap-2 min-w-0">
            <FaTrophy size={12} className="text-ui-accent shrink-0" />
            <span className="font-semibold text-ui-text text-xs leading-tight truncate group-hover:text-ui-accent transition-colors">
              {snapshot_data?.title || "Goal Milestone"}
            </span>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 bg-ui-accent/15 text-ui-accent border border-ui-accent/30">
            Milestone
          </span>
        </CardItem>
      </Link>
    );
  }

  if (attachment_type === "TASK") {
    return (
      <Link to={isOwn ? "/tasks" : authorLink} className="block group cursor-pointer">
        <CardItem className="flex items-center gap-2.5 min-w-0 group-hover:border-ui-border-bold transition-all">
          <FaCheckSquare size={13} className="text-ui-accent shrink-0" />
          <span className="font-semibold text-ui-text text-xs leading-tight truncate group-hover:text-ui-accent transition-colors">
            {snapshot_data?.title || "Completed Task"}
          </span>
        </CardItem>
      </Link>
    );
  }

  return null;
};

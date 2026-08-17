import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaFire,
  FaRocket,
  FaLightbulb,
  FaTrophy,
  FaCheckCircle,
  FaGraduationCap,
  FaBookOpen,
  FaTrash,
  FaBolt,
  FaBookmark,
  FaRegBookmark,
  FaCheck,
  FaShare,
} from "react-icons/fa";
import { FaHandsClapping } from "react-icons/fa6";
import type { FeedPost, ReactionType } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";

function formatRelativeTime(isoString: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(isoString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Recently";
  }
}

interface FeedPostCardProps {
  post: FeedPost;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({ post }) => {
  const toggleReaction = useSocialFeedStore((s) => s.toggleReaction);
  const deletePost = useSocialFeedStore((s) => s.deletePost);
  const myUsername = useUserDataStore((s) => s.username);
  const accessToken = useAuthStore((s) => s.accessToken);

  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const isAuthor =
    Boolean(accessToken && myUsername) &&
    post.user.username.toLowerCase() === myUsername.toLowerCase();

  const getTypeIcon = () => {
    switch (post.type) {
      case "habit_log":
        return <FaCheckCircle className="text-ui-success" />;
      case "learning":
        return <FaGraduationCap className="text-ui-info" />;
      case "goal_milestone":
        return <FaTrophy className="text-ui-warning" />;
      case "progress":
        return <FaRocket className="text-ui-accent" />;
      default:
        return <FaBookOpen className="text-ui-accent" />;
    }
  };

  const getTypeLabel = () => {
    switch (post.type) {
      case "habit_log":
        return "Habit Logged";
      case "learning":
        return "Daily Lesson";
      case "goal_milestone":
        return "Goal Milestone";
      case "progress":
        return "Progress Update";
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || "UP";
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="w-full py-4.5 flex flex-col gap-3 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/u/${post.user.username}`}
            className="w-9 h-9 rounded-full bg-ui-surface-raised border border-ui-border flex items-center justify-center font-medium text-xs text-ui-text hover:border-ui-accent transition-colors shrink-0 overflow-hidden"
          >
            {post.user.avatarUrl ? (
              <img
                src={post.user.avatarUrl}
                alt={post.user.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{getInitials(post.user.displayName)}</span>
            )}
          </Link>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/u/${post.user.username}`}
                className="font-semibold text-xs text-ui-text hover:text-ui-accent transition-colors truncate"
              >
                {post.user.displayName}
              </Link>
              <span
                className="text-[10px] px-1.5 py-0.2 rounded-md font-semibold bg-ui-surface-raised text-ui-text-muted border border-ui-border inline-flex items-center gap-0.5"
                title={`Level ${post.user.level} (${post.user.tierName})`}
              >
                <FaBolt size={8} className="text-amber-500" />
                <span>{post.user.level}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-ui-text-muted">
              <span>@{post.user.username}</span>
              <span>&middot;</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PublishingTypeBadge publishing_type={post.publishingType} />
          {isAuthor && (
            <button
              onClick={() => deletePost(post.id)}
              className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover transition-colors cursor-pointer"
              title="Delete post"
            >
              <FaTrash size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Post Category & Reward Pills */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-ui-surface-raised text-ui-text font-medium border border-ui-border text-[11px]">
          {getTypeIcon()}
          <span>{getTypeLabel()}</span>
        </span>

        {post.metadata?.habitName && (
          <span className="px-2 py-0.5 rounded-md bg-ui-surface-raised text-ui-text font-medium border border-ui-border text-[11px]">
            {post.metadata.habitName}
          </span>
        )}

        {post.metadata?.categoryTag && (
          <span className="px-2 py-0.5 rounded-md bg-ui-surface-raised text-ui-text-muted border border-ui-border text-[11px]">
            #{post.metadata.categoryTag}
          </span>
        )}

        {post.metadata?.streakDays !== undefined &&
          post.metadata.streakDays > 0 && (
            <span
              title={`${post.metadata.streakDays} Day Streak`}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500 font-semibold border border-amber-500/20 text-[11px]"
            >
              <FaFire size={10} />
              <span>{post.metadata.streakDays}</span>
            </span>
          )}
      </div>

      {/* Title & Content */}
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-ui-text text-sm leading-snug">
          {post.title}
        </h3>
        <p className="text-xs text-ui-text leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {/* Learning Takeaway Callout */}
      {post.metadata?.keyTakeaway && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-ui-text flex flex-col gap-1">
          <span className="font-semibold text-amber-500 flex items-center gap-1.5 text-xs">
            <FaLightbulb size={11} /> Key Principle / Takeaway
          </span>
          <span className="italic text-ui-text leading-relaxed">
            "{post.metadata.keyTakeaway}"
          </span>
        </div>
      )}

      {/* Progress Metric Bar */}
      {post.metadata?.progressValue !== undefined &&
        post.metadata?.targetValue !== undefined && (
          <div className="rounded-xl border border-ui-border bg-ui-surface-raised p-3 flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-ui-text-muted font-medium">
                Habit Progress
              </span>
              <span className="font-semibold text-ui-text">
                {post.metadata.progressValue} / {post.metadata.targetValue}{" "}
                {post.metadata.unit || ""}
              </span>
            </div>
            <div className="w-full bg-ui-surface rounded-full h-1.5 overflow-hidden border border-ui-border">
              <div
                className="bg-ui-accent h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (post.metadata.progressValue /
                        post.metadata.targetValue) *
                        100,
                    ),
                  )}%`,
                }}
              />
            </div>
          </div>
        )}

      {/* Action Bar: Reactions & Share/Bookmark */}
      <div className="flex items-center justify-between pt-1">
        {/* Reactions */}
        <div className="flex items-center gap-1.5">
          {(
            [
              {
                type: "fire",
                icon: <FaFire size={11} />,
                activeClass: "bg-amber-500/15 text-amber-500 border-amber-500/30",
              },
              {
                type: "clap",
                icon: <FaHandsClapping size={11} />,
                activeClass: "bg-ui-accent/15 text-ui-accent border-ui-accent/30",
              },
              {
                type: "rocket",
                icon: <FaRocket size={11} />,
                activeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
              },
              {
                type: "inspired",
                icon: <FaLightbulb size={11} />,
                activeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
              },
            ] as {
              type: ReactionType;
              icon: React.ReactNode;
              activeClass: string;
            }[]
          ).map(({ type, icon, activeClass }) => {
            const isActive = !!post.userReactions[type];
            const count = post.reactions[type] || 0;

            return (
              <button
                key={type}
                onClick={() => toggleReaction(post.id, type)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? activeClass
                    : "bg-ui-surface-raised border-ui-border text-ui-text-muted hover:border-ui-border-bold hover:text-ui-text"
                }`}
              >
                <span>{icon}</span>
                <span className="text-[11px]">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Right side utility icons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopyLink}
            title={copied ? "Link Copied!" : "Copy Link"}
            className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
          >
            {copied ? <FaCheck size={11} className="text-emerald-500" /> : <FaShare size={11} />}
          </button>
          <button
            type="button"
            onClick={() => setSaved(!saved)}
            title={saved ? "Saved" : "Save post"}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              saved
                ? "text-ui-accent hover:text-ui-accent"
                : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
            }`}
          >
            {saved ? <FaBookmark size={11} /> : <FaRegBookmark size={11} />}
          </button>
        </div>
      </div>
    </article>
  );
};

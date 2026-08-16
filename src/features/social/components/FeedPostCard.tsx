import React from "react";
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

  return (
    <article className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-5 transition-all duration-200 hover:border-ui-border-bold flex flex-col gap-4 shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={`/u/${post.user.username}`}
            className="w-10 h-10 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center font-bold text-sm text-ui-text-heading hover:border-ui-accent transition-colors shrink-0 overflow-hidden"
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

          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/u/${post.user.username}`}
                className="font-semibold text-sm text-ui-text-heading hover:text-ui-accent transition-colors"
              >
                {post.user.displayName}
              </Link>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-ui-active text-ui-text-muted border border-ui-border">
                LVL {post.user.level} {post.user.tierName}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-ui-text-muted">
              <span>@{post.user.username}</span>
              <span>•</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PublishingTypeBadge publishing_type={post.publishingType} />
          {isAuthor && (
            <button
              onClick={() => deletePost(post.id)}
              className="p-1.5 rounded-lg text-ui-text-faded hover:text-ui-danger hover:bg-ui-hover transition-colors"
              title="Delete post"
            >
              <FaTrash className="text-xs" />
            </button>
          )}
        </div>
      </div>

      {/* Post Category Pill */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-ui-surface text-ui-text font-medium border border-ui-border">
          {getTypeIcon()}
          <span>{getTypeLabel()}</span>
        </span>

        {post.metadata?.habitName && (
          <span className="px-2.5 py-1 rounded-md bg-ui-active text-ui-text-heading font-medium border border-ui-border">
            {post.metadata.habitName}
          </span>
        )}

        {post.metadata?.categoryTag && (
          <span className="px-2 py-1 rounded-md bg-ui-surface text-ui-text-muted border border-ui-border">
            #{post.metadata.categoryTag}
          </span>
        )}

        {post.metadata?.streakDays !== undefined &&
          post.metadata.streakDays > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-500 font-semibold border border-amber-500/20">
              <FaFire /> {post.metadata.streakDays}d Streak
            </span>
          )}

        {post.metadata?.xpEarned !== undefined && (
          <span className="inline-flex items-center px-2 py-1 rounded-md bg-ui-accent/10 text-ui-accent font-bold border border-ui-accent/20">
            +{post.metadata.xpEarned} XP
          </span>
        )}
      </div>

      {/* Title & Content */}
      <div className="flex flex-col gap-1.5">
        <h3 className="font-semibold text-ui-text-heading text-base leading-snug">
          {post.title}
        </h3>
        <p className="text-sm text-ui-text leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {/* Learning Takeaway Callout */}
      {post.metadata?.keyTakeaway && (
        <div className="rounded-xl border border-ui-border bg-ui-surface p-3 text-xs text-ui-text flex flex-col gap-1">
          <span className="font-semibold text-ui-text-heading flex items-center gap-1.5">
            <FaLightbulb className="text-amber-400" /> Key Takeaway
          </span>
          <span className="italic text-ui-text-secondary">
            "{post.metadata.keyTakeaway}"
          </span>
        </div>
      )}

      {/* Progress Metric Bar */}
      {post.metadata?.progressValue !== undefined &&
        post.metadata?.targetValue !== undefined && (
          <div className="rounded-xl border border-ui-border bg-ui-surface p-3 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-ui-text-muted font-medium">
                Progress Target
              </span>
              <span className="font-semibold text-ui-text-heading">
                {post.metadata.progressValue} / {post.metadata.targetValue}{" "}
                {post.metadata.unit || ""}
              </span>
            </div>
            <div className="w-full bg-ui-active rounded-full h-2 overflow-hidden">
              <div
                className="bg-ui-accent h-full rounded-full transition-all duration-500"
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

      {/* Reaction Actions Bar */}
      <div className="flex items-center gap-2 pt-2 border-t border-ui-border">
        {(
          [
            {
              type: "fire",
              icon: <FaFire />,
              label: "Fire",
              activeClass: "bg-amber-500/15 text-amber-500 border-amber-500/30",
            },
            {
              type: "clap",
              icon: <FaHandsClapping />,
              label: "Clap",
              activeClass: "bg-ui-accent/15 text-ui-accent border-ui-accent/30",
            },
            {
              type: "rocket",
              icon: <FaRocket />,
              label: "Rocket",
              activeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
            },
            {
              type: "inspired",
              icon: <FaLightbulb />,
              label: "Inspired",
              activeClass:
                "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
            },
          ] as {
            type: ReactionType;
            icon: React.ReactNode;
            label: string;
            activeClass: string;
          }[]
        ).map(({ type, icon, activeClass }) => {
          const isActive = !!post.userReactions[type];
          const count = post.reactions[type] || 0;

          return (
            <button
              key={type}
              onClick={() => toggleReaction(post.id, type)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-150 active:scale-95 ${
                isActive
                  ? activeClass
                  : "bg-ui-surface border-ui-border text-ui-text-muted hover:border-ui-border-bold hover:text-ui-text"
              }`}
            >
              <span className="text-xs">{icon}</span>
              <span>{count}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
};

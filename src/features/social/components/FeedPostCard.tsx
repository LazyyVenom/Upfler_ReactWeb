import React, { useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  FaFire,
  FaRocket,
  FaLightbulb,
  FaTrash,
  FaBolt,
  FaBookmark,
  FaRegBookmark,
  FaCheck,
  FaShare,
  FaBullseye,
  FaCheckSquare,
} from "react-icons/fa";
import { FaHandsClapping } from "react-icons/fa6";
import type { FeedPost, ReactionType, PostAttachment } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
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

  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const isAuthor =
    Boolean(myUsername) &&
    post.user.username.toLowerCase() === myUsername?.toLowerCase();

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2 && parts[0] && parts[1]) {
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

      {/* Optional Title */}
      {post.title && (
        <h3 className="font-semibold text-ui-text text-sm leading-snug">
          {post.title}
        </h3>
      )}

      {/* Markdown Content */}
      <div className="text-xs text-ui-text leading-relaxed prose prose-sm max-w-none text-left break-words space-y-2">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {post.content}
        </ReactMarkdown>
      </div>

      {/* Attachments Section */}
      {post.attachments && post.attachments.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          {post.attachments.map((att: PostAttachment, idx: number) => {
            if (att.attachment_type === "HABIT_LOG") {
              const snap = att.snapshot_data;
              const val = snap?.logged_value || 0;
              const tgt = snap?.target_value || 0;
              const percent = tgt > 0 ? Math.min(Math.round((val / tgt) * 100), 100) : 0;
              const isComplete = percent >= 100;

              return (
                <div
                  key={idx}
                  className="rounded-xl border border-ui-border bg-ui-surface-raised p-3.5 flex flex-col gap-2 transition-colors hover:border-ui-border-bold"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-xs text-ui-text truncate">
                        {snap?.habit_name || "Habit Progress"}
                      </span>
                      {snap?.streak_days !== undefined && snap.streak_days > 0 && (
                        <span
                          title={`${snap.streak_days} Day Streak`}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500 leading-none shrink-0"
                        >
                          <FaFire size={9} />
                          <span>{snap.streak_days}d streak</span>
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                        isComplete
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-ui-surface border border-ui-border text-ui-text-muted"
                      }`}
                    >
                      {isComplete ? "Done" : `${percent}%`}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="w-full bg-ui-surface rounded-full h-1.5 my-1 overflow-hidden border border-ui-border">
                      <div
                        className="h-full rounded-full transition-all duration-300 bg-ui-accent"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-ui-text-muted">
                      <span>
                        {val} {snap?.unit || ""}
                      </span>
                      <span>
                        {tgt} {snap?.unit || ""}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            if (att.attachment_type === "LEARNING") {
              const snap = att.snapshot_data;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-xs text-ui-text flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sky-400 flex items-center gap-1.5 text-xs">
                      <FaLightbulb size={11} /> {snap?.title || "Key Learning"}
                    </span>
                    {snap?.category && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        #{snap.category}
                      </span>
                    )}
                  </div>
                  <span className="italic text-ui-text leading-relaxed">
                    "{snap?.takeaway}"
                  </span>
                </div>
              );
            }

            if (att.attachment_type === "GOAL") {
              const snap = att.snapshot_data;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs text-ui-text flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <FaBullseye size={11} />
                    </div>
                    <span className="font-semibold text-xs text-ui-text truncate">
                      {snap?.title || "Goal Milestone"}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                    Milestone Reached
                  </span>
                </div>
              );
            }

            if (att.attachment_type === "TASK") {
              const snap = att.snapshot_data;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-2.5 text-xs text-ui-text flex items-center gap-2"
                >
                  <FaCheckSquare size={12} className="text-indigo-400 shrink-0" />
                  <span className="font-medium text-xs text-ui-text truncate">
                    {snap?.title || "Completed Task"}
                  </span>
                </div>
              );
            }

            return null;
          })}
        </div>
      )}

      {/* Action Bar: Reactions & Share/Bookmark */}
      <div className="flex items-center justify-between pt-1 border-t border-ui-border/50 mt-1">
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

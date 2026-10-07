import React, { useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { IoFlame } from "react-icons/io5";
import {
  FaRocket,
  FaLightbulb,
  FaTrash,
  FaBolt,
  FaBookmark,
  FaRegBookmark,
  FaCheck,
  FaShare,
} from "react-icons/fa";
import { FaHandsClapping } from "react-icons/fa6";
import type { FeedPost, ReactionType, PostAttachment } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { PostAttachmentCard } from "./PostAttachmentCard";

function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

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

  const toggleBookmark = useSocialFeedStore((s) => s.toggleBookmark);
  const saved = post.isBookmarked;
  const [copied, setCopied] = useState(false);

  const isAuthor =
    Boolean(myUsername) &&
    post.user.username.toLowerCase() === myUsername?.toLowerCase();

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="w-full p-4.5 sm:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all shadow-2xs flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/u/${post.user.username}`} className="shrink-0">
            <UserAvatar
              src={post.user.avatarUrl}
              name={post.user.displayName}
              username={post.user.username}
              size={36}
            />
          </Link>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/u/${post.user.username}`}
                className="font-semibold text-sm text-ui-text hover:text-ui-accent transition-colors truncate"
              >
                {post.user.displayName}
              </Link>
              <span
                className="text-xs px-2 py-0.5 rounded-md font-semibold bg-ui-surface/60 text-ui-text-muted border border-ui-border/70 inline-flex items-center gap-1"
                title={`Level ${post.user.level} (${post.user.tierName})`}
              >
                <FaBolt size={9} className="text-ui-accent" />
                <span>{post.user.level}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ui-text-muted">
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
        <h3 className="font-semibold text-ui-text text-base leading-snug">
          {post.title}
        </h3>
      )}

      {/* Markdown Content */}
      <div className="text-sm text-ui-text leading-relaxed prose max-w-none text-left break-words space-y-2.5">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            input: (props) => (
              <input
                {...withoutNode(props)}
                className="accent-ui-accent rounded-xs cursor-default inline-block align-middle mr-1.5"
              />
            ),
            a: ({ children, ...props }) => (
              <a
                {...withoutNode(props)}
                className="text-ui-accent hover:underline font-medium transition-colors"
                target="_blank"
                rel="noreferrer"
              >
                {children}
              </a>
            ),
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      {/* Attachments Section */}
      {post.attachments && post.attachments.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          {post.attachments.map((att: PostAttachment, idx: number) => (
            <PostAttachmentCard key={idx} attachment={att} />
          ))}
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
                icon: <IoFlame size={12} />,
                activeClass: "bg-ui-warning/15 text-ui-warning border-ui-warning/30",
              },
              {
                type: "clap",
                icon: <FaHandsClapping size={12} />,
                activeClass: "bg-ui-accent/15 text-ui-accent border-ui-accent/30",
              },
              {
                type: "rocket",
                icon: <FaRocket size={12} />,
                activeClass: "bg-ui-info/15 text-ui-info border-ui-info/30",
              },
              {
                type: "inspired",
                icon: <FaLightbulb size={12} />,
                activeClass: "bg-ui-success/15 text-ui-success border-ui-success/30",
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
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? activeClass
                    : "bg-ui-surface/60 border-ui-border/70 text-ui-text-muted hover:border-ui-border-bold hover:bg-ui-hover/60 hover:text-ui-text"
                }`}
              >
                <span>{icon}</span>
                <span className="text-xs font-semibold">{count}</span>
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
            {copied ? <FaCheck size={11} className="text-ui-success" /> : <FaShare size={11} />}
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(post.id)}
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

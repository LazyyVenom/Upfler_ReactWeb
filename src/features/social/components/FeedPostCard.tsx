import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
  FaLink,
} from "react-icons/fa";
import { FaHandsClapping } from "react-icons/fa6";
import type { FeedPost, ReactionType, PostAttachment } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { PostAttachmentCard } from "./PostAttachmentCard";
import { withoutNode } from "@/shared/utils/markdown";
import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";
import { useAuthStore } from "@/features/auth/store/authStore";
import { copyLink } from "@/shared/utils/copyLink";
import SafetyMenu from "@/features/moderation/components/SafetyMenu";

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

function formatExactTime(isoString: string): string {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest("a, button, input, textarea, label"))
  );
}

interface FeedPostCardProps {
  post: FeedPost;
  onDeleted?: () => void;
  isDetail?: boolean;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({
  post,
  onDeleted,
  isDetail = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const postPath = `/p/${post.id}`;
  const toggleReaction = useSocialFeedStore((s) => s.toggleReaction);
  const deletePost = useSocialFeedStore((s) => s.deletePost);
  const myUsername = useUserDataStore((s) => s.username);

  const toggleBookmark = useSocialFeedStore((s) => s.toggleBookmark);
  const saved = post.isBookmarked;
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const deleted = await deletePost(post.id);
    setDeleting(false);
    setConfirmingDelete(false);
    if (deleted) onDeleted?.();
  };

  const handleReact = (type: ReactionType) => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location } });
      return;
    }
    void toggleReaction(post.id, type);
  };

  const handleOpenPost = (e: React.MouseEvent) => {
    if (isDetail || isInteractiveTarget(e.target)) return;
    if (window.getSelection()?.toString()) return;
    navigate(postPath);
  };

  const isAuthor =
    isLoggedIn &&
    Boolean(myUsername) &&
    post.user.username.toLowerCase() === myUsername?.toLowerCase();

  return (
    <article className="w-full p-4.5 sm:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all shadow-2xs flex flex-col gap-3.5">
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
              <Link
                to={`/u/${post.user.username}`}
                className="hover:text-ui-text transition-colors"
              >
                @{post.user.username}
              </Link>
              <span>&middot;</span>
              <Link
                to={postPath}
                title={formatExactTime(post.createdAt)}
                className="hover:text-ui-text hover:underline transition-colors"
              >
                {formatRelativeTime(post.createdAt)}
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PublishingTypeBadge publishing_type={post.publishingType} />
          {isAuthor && (
            <button
              onClick={() => setConfirmingDelete(true)}
              className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover transition-colors cursor-pointer"
              title="Delete post"
            >
              <FaTrash size={11} />
            </button>
          )}
          {isLoggedIn && Boolean(myUsername) && !isAuthor && (
            <SafetyMenu username={post.user.username} postId={post.id} />
          )}
        </div>
      </div>

      <div
        onClick={handleOpenPost}
        className={`ph-no-capture flex flex-col gap-3.5 ${isDetail ? "" : "cursor-pointer"}`}
      >
        {post.title && (
          <h3 className="font-semibold text-ui-text text-base leading-snug">
            {post.title}
          </h3>
        )}

        <div className="text-sm text-ui-text leading-relaxed prose max-w-none text-left break-words space-y-2.5">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              img: ({ alt }) => (alt ? <span>{alt}</span> : null),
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
      </div>

      {post.attachments && post.attachments.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          {post.attachments.map((att: PostAttachment, idx: number) => (
            <PostAttachmentCard
              key={idx}
              attachment={att}
              authorUsername={post.user.username}
              isOwn={isAuthor}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                type: "fire",
                icon: <IoFlame size={12} />,
                activeClass:
                  "bg-ui-warning/15 text-ui-warning border-ui-warning/30",
              },
              {
                type: "clap",
                icon: <FaHandsClapping size={12} />,
                activeClass:
                  "bg-ui-accent/15 text-ui-accent border-ui-accent/30",
              },
              {
                type: "rocket",
                icon: <FaRocket size={12} />,
                activeClass: "bg-ui-info/15 text-ui-info border-ui-info/30",
              },
              {
                type: "inspired",
                icon: <FaLightbulb size={12} />,
                activeClass:
                  "bg-ui-success/15 text-ui-success border-ui-success/30",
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
                onClick={() => handleReact(type)}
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

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void copyLink(postPath)}
            title="Copy link"
            className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
          >
            <FaLink size={11} />
          </button>
          {isLoggedIn && (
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
          )}
        </div>
      </div>

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete this post?"
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={() => void handleDelete()}
          onClose={() => setConfirmingDelete(false)}
        />
      )}
    </article>
  );
};

import React, { Suspense, memo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoFlame } from "react-icons/io5";
import {
  FaRocket,
  FaLightbulb,
  FaTrash,
  FaBolt,
  FaBookmark,
  FaRegBookmark,
  FaLink,
  FaRegComment,
} from "react-icons/fa";
import { FaHandsClapping } from "react-icons/fa6";
import type { FeedPost, ReactionType, PostAttachment } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import PublishingTypeBadge from "@/shared/components/Badge/PublishingTypeBadge";
import { PostAttachmentCard } from "./PostAttachmentCard";
import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";
import { useAuthStore } from "@/features/auth/store/authStore";
import { copyLink } from "@/shared/utils/copyLink";
import SafetyMenu from "@/features/moderation/components/SafetyMenu";
import { lazyPage } from "@/shared/utils/lazyPage";
import { formatExactTime, formatRelativeTime } from "../utils/time";
import { COMMENTS_ANCHOR } from "../types/comment";
import { countLabel } from "@/shared/utils/plural";

const FeedPostMarkdown = lazyPage(() => import("./FeedPostMarkdown"));
FeedPostMarkdown.preload().catch(() => undefined);

const ICON_BUTTON =
  "size-10 lg:size-auto lg:p-1.5 flex items-center justify-center rounded-full lg:rounded-lg transition-colors cursor-pointer";
const ICON = "size-3.5 lg:size-[11px]";
const REACTION_ICON = "size-4 lg:size-3";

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

function FeedPostCardView({
  post,
  onDeleted,
  isDetail = false,
}: FeedPostCardProps) {
  const navigate = useNavigate();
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
      const { pathname, search, hash } = window.location;
      navigate("/login", { state: { from: { pathname, search, hash } } });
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
    <article className="w-full min-w-0 py-4 lg:p-5 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface-raised lg:hover:border-ui-border-bold transition-all lg:shadow-2xs flex flex-col gap-3 lg:gap-3.5">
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

        <div className="flex items-center gap-1 lg:gap-2 shrink-0 -mr-2 lg:mr-0">
          <PublishingTypeBadge publishing_type={post.publishingType} />
          {isAuthor && (
            <button
              onClick={() => setConfirmingDelete(true)}
              className={`${ICON_BUTTON} text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover`}
              title="Delete post"
            >
              <FaTrash className={ICON} />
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

        {post.content.trim() && (
          <div className="post-markdown text-[15px] lg:text-sm text-ui-text text-left">
            <Suspense
              fallback={<p className="whitespace-pre-wrap break-words">{post.content}</p>}
            >
              <FeedPostMarkdown content={post.content} mentions={post.mentions} />
            </Suspense>
          </div>
        )}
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

      <div className="flex items-center justify-between gap-1 lg:flex-wrap lg:gap-2 -mx-2 lg:mx-0 lg:pt-1">
        <div className="flex items-center lg:flex-wrap lg:gap-1.5">
          {(
            [
              {
                type: "fire",
                label: "Fire",
                icon: <IoFlame className={REACTION_ICON} />,
                activeClass:
                  "bg-ui-warning/15 text-ui-warning border-ui-warning/30",
              },
              {
                type: "clap",
                label: "Clap",
                icon: <FaHandsClapping className={REACTION_ICON} />,
                activeClass:
                  "bg-ui-accent/15 text-ui-accent border-ui-accent/30",
              },
              {
                type: "rocket",
                label: "Rocket",
                icon: <FaRocket className={REACTION_ICON} />,
                activeClass: "bg-ui-info/15 text-ui-info border-ui-info/30",
              },
              {
                type: "inspired",
                label: "Inspired",
                icon: <FaLightbulb className={REACTION_ICON} />,
                activeClass:
                  "bg-ui-success/15 text-ui-success border-ui-success/30",
              },
            ] as {
              type: ReactionType;
              label: string;
              icon: React.ReactNode;
              activeClass: string;
            }[]
          ).map(({ type, label, icon, activeClass }) => {
            const isActive = !!post.userReactions[type];
            const count = post.reactions[type] || 0;

            return (
              <button
                key={type}
                type="button"
                onClick={() => handleReact(type)}
                aria-label={count > 0 ? `${label}, ${countLabel(count, "reaction")}` : label}
                aria-pressed={isActive}
                title={label}
                className={`flex items-center gap-1.5 h-10 lg:h-auto px-2.5 lg:px-3 lg:py-1.5 rounded-full lg:rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? activeClass
                    : "border-transparent lg:bg-ui-surface/60 lg:border-ui-border/70 text-ui-text-muted lg:hover:border-ui-border-bold hover:bg-ui-hover/60 hover:text-ui-text"
                }`}
              >
                <span>{icon}</span>
                {count > 0 && (
                  <span className="text-sm lg:text-xs font-semibold tabular-nums">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center lg:gap-1">
          <Link
            to={`${postPath}#${COMMENTS_ANCHOR}`}
            state={{ compose: true }}
            title="Comments"
            aria-label={countLabel(post.commentsCount, "comment")}
            className="flex items-center gap-1.5 h-10 lg:h-auto px-2.5 lg:px-2 lg:py-1.5 rounded-full lg:rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors"
          >
            <FaRegComment className={REACTION_ICON} />
            {post.commentsCount > 0 && (
              <span className="text-sm lg:text-xs font-semibold tabular-nums">
                {post.commentsCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => void copyLink(postPath)}
            title="Copy link"
            className={`${ICON_BUTTON} text-ui-text-muted hover:text-ui-text hover:bg-ui-hover`}
          >
            <FaLink className={ICON} />
          </button>
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => toggleBookmark(post.id)}
              title={saved ? "Saved" : "Save post"}
              className={`${ICON_BUTTON} ${
                saved
                  ? "text-ui-accent hover:text-ui-accent"
                  : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
              }`}
            >
              {saved ? (
                <FaBookmark className={ICON} />
              ) : (
                <FaRegBookmark className={ICON} />
              )}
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
}

export const FeedPostCard = memo(FeedPostCardView);

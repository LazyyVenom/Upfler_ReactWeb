import { Link } from "react-router-dom";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { useNotificationsStore } from "../store/notificationsStore";
import type {
  NotificationResponse,
  NotificationType,
} from "../types/notification";
import {
  FaBell,
  FaRegHeart,
  FaTrophy,
  FaUserPlus,
  FaTrash,
  FaRegEnvelope,
  FaRegEnvelopeOpen,
  FaRegComment,
  FaAt,
} from "react-icons/fa";
import { commentAnchor } from "@/features/social/types/comment";

const ACTION_BUTTON =
  "size-10 lg:size-auto lg:p-1.5 flex items-center justify-center text-ui-text-muted hover:bg-ui-surface-overlay/80 rounded-full lg:rounded-lg transition-colors cursor-pointer";
const ACTION_ICON = "size-3.5 lg:size-2.5";

function relativeTime(iso: string): string {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString();
}

function payloadString(n: NotificationResponse, key: string): string | null {
  const value = n.payload?.[key];
  return typeof value === "string" && value ? value : null;
}

function withSnippet(text: string, n: NotificationResponse): string {
  const snippet = payloadString(n, "snippet");
  return snippet ? `${text}: ${snippet}` : text;
}

function notificationText(n: NotificationResponse): string {
  const name = n.actor?.name ?? "Someone";
  switch (n.type) {
    case "FOLLOW":
      return `${name} followed you`;
    case "REACTION":
      return `${name} reacted to your post`;
    case "COMMENT":
      return withSnippet(`${name} commented`, n);
    case "MENTION":
      return withSnippet(`${name} mentioned you`, n);
    case "LEVEL_UP":
      return `You reached level ${String(n.payload?.level ?? "")}`.trim();
    default: {
      const title = n.payload?.title;
      return typeof title === "string" ? title : "Notification";
    }
  }
}

function discussionLink(n: NotificationResponse): string | null {
  const postId = payloadString(n, "post_id");
  if (!postId) return null;
  const commentId = payloadString(n, "comment_id");
  return commentId ? `/p/${postId}#${commentAnchor(commentId)}` : `/p/${postId}`;
}

function notificationLink(n: NotificationResponse): string | null {
  if (n.type === "FOLLOW" && n.actor) return `/u/${n.actor.username}`;
  if (n.type === "REACTION" && n.entity_id) return `/p/${n.entity_id}`;
  if (n.type === "COMMENT" || n.type === "MENTION") return discussionLink(n);
  return null;
}

function notificationIcon(type: NotificationType) {
  switch (type) {
    case "FOLLOW":
      return <FaUserPlus className="text-ui-text-muted" size={11} />;
    case "REACTION":
      return <FaRegHeart className="text-ui-text-muted" size={11} />;
    case "COMMENT":
      return <FaRegComment className="text-ui-text-muted" size={11} />;
    case "MENTION":
      return <FaAt className="text-ui-text-muted" size={10} />;
    case "LEVEL_UP":
      return <FaTrophy className="text-ui-text-muted" size={11} />;
    default:
      return <FaBell className="text-ui-text-muted" size={11} />;
  }
}

function NotificationRow({ item }: { item: NotificationResponse }) {
  const markRead = useNotificationsStore((s) => s.markRead);
  const remove = useNotificationsStore((s) => s.remove);
  const link = notificationLink(item);

  const handleClick = () => {
    if (!item.read) markRead(item.id, true);
  };

  const textClass = `text-sm lg:text-xs truncate ${
    item.read
      ? "font-medium text-ui-text-secondary"
      : "font-semibold text-ui-text"
  }`;

  return (
    <div
      onClick={handleClick}
      className={`w-full flex items-center justify-between gap-2 lg:gap-3 py-3 lg:px-3 lg:py-2 lg:rounded-xl lg:border lg:shadow-2xs transition-all duration-200 text-left cursor-pointer ${
        item.read
          ? "lg:border-ui-border/60 lg:bg-ui-surface/40 lg:hover:border-ui-border-bold"
          : "lg:border-ui-border/70 lg:bg-ui-surface/60 lg:hover:bg-ui-hover/60 lg:hover:border-ui-border-bold"
      }`}
    >
      <div className="flex items-center gap-3 lg:gap-2.5 min-w-0 flex-1">
        {item.actor ? (
          <Link
            to={`/u/${item.actor.username}`}
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
            className="relative shrink-0"
          >
            <UserAvatar
              username={item.actor.username}
              name={item.actor.name}
              src={item.actor.avatar_url}
              size={32}
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center shadow-2xs">
              {notificationIcon(item.type)}
            </span>
          </Link>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center shrink-0 shadow-2xs">
            {notificationIcon(item.type)}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center gap-0.5 lg:gap-1.5 min-w-0 flex-1">
          {link ? (
            <Link
              to={link}
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className={`${textClass} hover:underline`}
            >
              {notificationText(item)}
            </Link>
          ) : (
            <span className={textClass}>{notificationText(item)}</span>
          )}
          <span className="flex items-center gap-1.5 shrink-0">
            {!item.read && (
              <span className="w-1.5 h-1.5 rounded-full bg-ui-accent shrink-0" />
            )}
            <span className="text-xs lg:text-[11px] text-ui-text-muted font-normal">
              {relativeTime(item.created_at)}
            </span>
          </span>
        </div>
      </div>

      <div className="flex items-center lg:gap-0.5 shrink-0 -mr-2 lg:mr-0">
        <button
          type="button"
          aria-label={item.read ? "Mark as unread" : "Mark as read"}
          title={item.read ? "Mark as unread" : "Mark as read"}
          onClick={(e) => {
            e.stopPropagation();
            markRead(item.id, !item.read);
          }}
          className={`${ACTION_BUTTON} hover:text-ui-text`}
        >
          {item.read ? (
            <FaRegEnvelope className={ACTION_ICON} />
          ) : (
            <FaRegEnvelopeOpen className={ACTION_ICON} />
          )}
        </button>
        <button
          type="button"
          aria-label="Delete notification"
          onClick={(e) => {
            e.stopPropagation();
            remove(item.id);
          }}
          className={`${ACTION_BUTTON} hover:text-ui-danger`}
        >
          <FaTrash className={ACTION_ICON} />
        </button>
      </div>
    </div>
  );
}

export default NotificationRow;

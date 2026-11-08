import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { CardItem, RightSideWrapper } from "@/shared/components";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button } from "@/shared/components/Button";
import UnderlineTabs, {
  type TabItem,
} from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import type {
  NotificationFilter,
  NotificationResponse,
  NotificationType,
} from "@/features/notifications/types/notification";
import {
  FaBell,
  FaRegHeart,
  FaTrophy,
  FaUserPlus,
  FaTrash,
  FaCheckDouble,
  FaRegEnvelope,
  FaRegEnvelopeOpen,
} from "react-icons/fa";

const TABS: TabItem<NotificationFilter>[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "SOCIAL", label: "Social" },
  { key: "PROGRESS", label: "Progress" },
  { key: "SYSTEM", label: "System" },
];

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

function notificationText(n: NotificationResponse): string {
  const name = n.actor?.name ?? "Someone";
  switch (n.type) {
    case "FOLLOW":
      return `${name} followed you`;
    case "REACTION":
      return `${name} reacted to your post`;
    case "LEVEL_UP":
      return `You reached level ${String(n.payload?.level ?? "")}`.trim();
    default: {
      const title = n.payload?.title;
      return typeof title === "string" ? title : "Notification";
    }
  }
}

function notificationLink(n: NotificationResponse): string | null {
  if (n.type === "FOLLOW" && n.actor) return `/u/${n.actor.username}`;
  if (n.type === "REACTION" && n.entity_id) return `/p/${n.entity_id}`;
  return null;
}

function notificationIcon(type: NotificationType) {
  switch (type) {
    case "FOLLOW":
      return <FaUserPlus className="text-ui-text-muted" size={11} />;
    case "REACTION":
      return <FaRegHeart className="text-ui-text-muted" size={11} />;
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

  return (
    <CardItem
      as="div"
      variant={item.read ? "completed" : "default"}
      onClick={handleClick}
      className="flex items-center justify-between gap-3 cursor-pointer"
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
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

        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {link ? (
            <Link
              to={link}
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className={`text-xs truncate hover:underline ${
                item.read
                  ? "font-medium text-ui-text-secondary"
                  : "font-semibold text-ui-text"
              }`}
            >
              {notificationText(item)}
            </Link>
          ) : (
            <span
              className={`text-xs truncate ${
                item.read
                  ? "font-medium text-ui-text-secondary"
                  : "font-semibold text-ui-text"
              }`}
            >
              {notificationText(item)}
            </span>
          )}
          {!item.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-ui-accent shrink-0" />
          )}
          <span className="text-[11px] text-ui-text-muted shrink-0 font-normal">
            {relativeTime(item.created_at)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          aria-label={item.read ? "Mark as unread" : "Mark as read"}
          title={item.read ? "Mark as unread" : "Mark as read"}
          onClick={(e) => {
            e.stopPropagation();
            markRead(item.id, !item.read);
          }}
          className="p-1.5 text-ui-text-muted hover:text-ui-text hover:bg-ui-surface-overlay/80 rounded-lg transition-colors cursor-pointer"
        >
          {item.read ? (
            <FaRegEnvelope size={10} />
          ) : (
            <FaRegEnvelopeOpen size={10} />
          )}
        </button>
        <button
          type="button"
          aria-label="Delete notification"
          onClick={(e) => {
            e.stopPropagation();
            remove(item.id);
          }}
          className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-surface-overlay/80 rounded-lg transition-colors cursor-pointer"
        >
          <FaTrash size={10} />
        </button>
      </div>
    </CardItem>
  );
}

function NotificationsMainSection() {
  const notifications = useNotificationsStore((s) => s.notifications);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const filter = useNotificationsStore((s) => s.filter);
  const loading = useNotificationsStore((s) => s.loading);
  const error = useNotificationsStore((s) => s.error);
  const hasMore = useNotificationsStore((s) => s.hasMore);
  const setFilter = useNotificationsStore((s) => s.setFilter);
  const fetchPage = useNotificationsStore((s) => s.fetchPage);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);

  useEffect(() => {
    fetchPage(true);
  }, [fetchPage, filter]);

  return (
    <div className="w-full flex flex-col gap-3.5">
      <PageHeader
        title="Notifications"
        badge={
          unreadCount > 0 ? (
            <Badge variant="accent-subtle" pill size="sm">
              {unreadCount} new
            </Badge>
          ) : undefined
        }
        actions={
          unreadCount > 0 ? (
            <Button
              size="xs"
              variant="outline"
              icon={<FaCheckDouble size={10} className="text-ui-accent" />}
              onClick={markAllRead}
            >
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <UnderlineTabs<NotificationFilter>
        tabs={TABS}
        activeKey={filter}
        onChange={setFilter}
        size="sm"
      />

      {error && notifications.length === 0 ? (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40 p-8 flex flex-col items-center gap-2 text-center">
          <span className="text-xs text-ui-text-muted">{error}</span>
          <Button size="xs" variant="outline" onClick={() => fetchPage(true)}>
            Retry
          </Button>
        </div>
      ) : loading && notifications.length === 0 ? (
        <SkeletonList count={5} lines={1} />
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {notifications.map((item) => (
            <NotificationRow key={item.id} item={item} />
          ))}
          {hasMore && (
            <Button
              size="xs"
              variant="outline"
              disabled={loading}
              onClick={() => fetchPage()}
              className="self-center mt-1"
            >
              Load more
            </Button>
          )}
        </div>
      ) : (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40 p-8 flex flex-col items-center justify-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center text-sm text-ui-text-muted shadow-2xs">
            <FaBell />
          </div>
          <h3 className="font-semibold text-xs text-ui-text-heading">
            No notifications
          </h3>
        </div>
      )}
    </div>
  );
}

function NotificationsRightSection() {
  const preferences = useNotificationsStore((s) => s.preferences);
  const fetchPreferences = useNotificationsStore((s) => s.fetchPreferences);
  const updatePreferences = useNotificationsStore((s) => s.updatePreferences);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const items = [
    {
      id: "social_alerts" as const,
      title: "Social alerts",
      icon: <FaRegHeart className="text-ui-text-muted" size={11} />,
    },
  ];

  return (
    <RightSideWrapper
      heading="Notification Preferences"
      maxHeight="none"
    >
      <div className="flex flex-col gap-1.5 w-full">
        {items.map((pref) => {
          const enabled = preferences?.[pref.id] ?? false;
          const toggle = () => {
            if (preferences) updatePreferences({ [pref.id]: !enabled });
          };
          return (
            <CardItem
              key={pref.id}
              as="div"
              onClick={toggle}
              className="flex items-center justify-between gap-2.5 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center shrink-0 shadow-2xs">
                  {pref.icon}
                </div>
                <span className="text-xs font-semibold text-ui-text truncate">
                  {pref.title}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`Toggle ${pref.title}`}
                disabled={!preferences}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle();
                }}
                className={`w-8 h-[18px] flex items-center rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  enabled
                    ? "bg-ui-accent"
                    : "bg-ui-surface-overlay/90 border border-ui-border"
                }`}
              >
                <div
                  className={`bg-ui-surface w-3.5 h-3.5 rounded-full shadow-2xs transform transition-transform ${
                    enabled ? "translate-x-3.5" : "translate-x-0"
                  }`}
                />
              </button>
            </CardItem>
          );
        })}
      </div>
    </RightSideWrapper>
  );
}

function NotificationsPage() {
  return (
    <>
      <title>Notifications &middot; UpFler</title>
      <DashboardBase
        main={<NotificationsMainSection />}
        right={<NotificationsRightSection />}
      />
    </>
  );
}

export default NotificationsPage;

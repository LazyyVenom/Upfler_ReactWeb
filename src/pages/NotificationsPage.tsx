import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { CardItem, RightSideWrapper } from "@/shared/components";
import { Button } from "@/shared/components/Button";
import UnderlineTabs, {
  type TabItem,
} from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import type { NotificationFilter } from "@/features/notifications/types/notification";
import NotificationRow from "@/features/notifications/components/NotificationRow";
import { FailureInline } from "@/shared/components/Failure";
import { FaBell, FaRegHeart, FaCheckDouble } from "react-icons/fa";

const TABS: TabItem<NotificationFilter>[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "SOCIAL", label: "Social" },
  { key: "PROGRESS", label: "Progress" },
  { key: "SYSTEM", label: "System" },
];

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
              className="max-sm:min-h-11"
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
        bleed
      />

      {error && notifications.length === 0 ? (
        <FailureInline bordered error={error} onRetry={() => fetchPage(true)} />
      ) : loading && notifications.length === 0 ? (
        <SkeletonList count={5} lines={1} />
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-col divide-y divide-ui-border lg:divide-y-0 lg:gap-1.5">
            {notifications.map((item) => (
              <NotificationRow key={item.id} item={item} />
            ))}
          </div>
          {error && (
            <FailureInline compact error={error} onRetry={() => fetchPage()} />
          )}
          {hasMore && !error && (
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

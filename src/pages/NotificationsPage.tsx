import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { Button } from "@/shared/components/Button";
import UnderlineTabs, {
  type TabItem,
} from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import type { NotificationFilter } from "@/features/notifications/types/notification";
import NotificationRow from "@/features/notifications/components/NotificationRow";
import { FailureInline } from "@/shared/components/Failure";
import { FaBell, FaCheckDouble } from "react-icons/fa";

const TABS: TabItem<NotificationFilter>[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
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

function NotificationsPage() {
  return (
    <>
      <title>Notifications &middot; UpFler</title>
      <DashboardBase main={<NotificationsMainSection />} />
    </>
  );
}

export default NotificationsPage;

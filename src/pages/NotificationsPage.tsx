import DashboardBase from "../layout/DashboardBase";

function NotificationsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Notifications
      </h1>
      <p className="text-ui-text-secondary mb-2">
        View your latest notifications here.
      </p>
    </div>
  );
}

function NotificationsRightSection() {
  return null;
}

function NotificationsPage() {
  return (
    <DashboardBase
      main={<NotificationsMainSection />}
      right={<NotificationsRightSection />}
    />
  );
}

export default NotificationsPage;

import DashboardLayout from "../layout/DashboardLayout";

function NotificationsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Notifications
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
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
    <DashboardLayout
      main={<NotificationsMainSection />}
      right={<NotificationsRightSection />}
    />
  );
}

export default NotificationsPage;

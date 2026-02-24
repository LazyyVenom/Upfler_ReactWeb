import DashboardLayout from "../layout/DashboardLayout";

function GroupsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Groups
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Explore and join groups to connect with others.
      </p>
    </div>
  );
}

function GroupsRightSection() {
  return null;
}

function GroupsPage() {
  return (
    <DashboardLayout
      main={<GroupsMainSection />}
      right={<GroupsRightSection />}
    />
  );
}

export default GroupsPage;

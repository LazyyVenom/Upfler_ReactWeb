import DashboardLayout from "../layout/DashboardLayout";

function LeaderboardsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Leaderboards
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        See how you rank among others.
      </p>
    </div>
  );
}

function LeaderboardsRightSection() {
  return null;
}

function LeaderboardsPage() {
  return (
    <DashboardLayout
      main={<LeaderboardsMainSection />}
      right={<LeaderboardsRightSection />}
    />
  );
}

export default LeaderboardsPage;

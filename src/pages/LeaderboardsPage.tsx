import DashboardBase from "../layout/DashboardBase";

function LeaderboardsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Leaderboards
      </h1>
      <p className="text-ui-text-secondary mb-2">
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
    <DashboardBase
      main={<LeaderboardsMainSection />}
      right={<LeaderboardsRightSection />}
    />
  );
}

export default LeaderboardsPage;

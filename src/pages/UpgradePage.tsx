import DashboardBase from "../layout/DashboardBase";

function UpgradeMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Upgrade
      </h1>
      <p className="text-ui-text-secondary mb-2">
        Upgrade your experience for more features.
      </p>
    </div>
  );
}

function UpgradeRightSection() {
  return null;
}

function UpgradePage() {
  return (
    <DashboardBase
      main={<UpgradeMainSection />}
      right={<UpgradeRightSection />}
    />
  );
}

export default UpgradePage;

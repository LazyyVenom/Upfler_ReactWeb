import DashboardLayout from "../layout/DashboardLayout";

function UpgradeMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Upgrade
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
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
    <DashboardLayout
      main={<UpgradeMainSection />}
      right={<UpgradeRightSection />}
    />
  );
}

export default UpgradePage;

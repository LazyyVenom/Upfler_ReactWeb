import DashboardBase from "../layout/DashboardBase";

function SavedMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Saved
      </h1>
      <p className="text-ui-text-secondary mb-2">
        Your saved items will appear here.
      </p>
    </div>
  );
}

function SavedRightSection() {
  return null;
}

function SavedPage() {
  return (
    <DashboardBase
      main={<SavedMainSection />}
      right={<SavedRightSection />}
    />
  );
}

export default SavedPage;

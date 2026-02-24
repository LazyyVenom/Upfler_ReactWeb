import DashboardLayout from "../layout/DashboardLayout";

function SavedMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Saved
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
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
    <DashboardLayout
      main={<SavedMainSection />}
      right={<SavedRightSection />}
    />
  );
}

export default SavedPage;

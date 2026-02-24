import DashboardLayout from "../layout/DashboardLayout";

function LearningsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Learnings
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Track your learnings and progress.
      </p>
    </div>
  );
}

function LearningsRightSection() {
  return null;
}

function LearningsPage() {
  return (
    <DashboardLayout
      main={<LearningsMainSection />}
      right={<LearningsRightSection />}
    />
  );
}

export default LearningsPage;

import DashboardBase from "../layout/DashboardBase";

function LearningsMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Learnings
      </h1>
      <p className="text-ui-text-secondary mb-2">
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
    <DashboardBase
      main={<LearningsMainSection />}
      right={<LearningsRightSection />}
    />
  );
}

export default LearningsPage;

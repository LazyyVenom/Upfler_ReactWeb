import DashboardBase from "../layout/DashboardBase";

function SocialMainSection() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-ui-text">
        Social
      </h1>
      <p className="text-ui-text-secondary mb-2">
        Explore and join social to connect with others.
      </p>
    </div>
  );
}

function SocialRightSection() {
  return null;
}

function SocialPage() {
  return (
    <DashboardBase
      main={<SocialMainSection />}
      right={<SocialRightSection />}
    />
  );
}

export default SocialPage;

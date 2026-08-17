import AddPost from "@/features/social/components/AddPost";
import PeopleWithYourInterests from "@/features/social/components/PeopleWithYourInterests";
import UserFeed from "@/features/social/components/UserFeed";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";

function SocialMainSection() {
  return (
    <>
      <AddPost />
      <UserFeed />
    </>
  );
}

function SocialRightSection() {
  return (
    <>
      <PeopleWithYourInterests />
    </>
  );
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

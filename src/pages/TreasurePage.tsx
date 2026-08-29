import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { TreasureMainSection, TreasureRightSection } from "@/features/treasure";

function TreasurePage() {
  return (
    <>
      <title>Treasure Vault & Cards &middot; UpFler</title>
      <DashboardBase
        main={<TreasureMainSection />}
        right={<TreasureRightSection />}
      />
    </>
  );
}

export default TreasurePage;

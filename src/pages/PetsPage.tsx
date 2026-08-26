import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { PetsMainSection, PetsRightSection } from "@/features/pets";

function PetsPage() {
  return (
    <>
      <title>Companions & Sanctuary &middot; UpFler</title>
      <DashboardBase
        main={<PetsMainSection />}
        right={<PetsRightSection />}
      />
    </>
  );
}

export default PetsPage;

import { Outlet } from "react-router-dom";
import LeftSection from "@/layout/DashboardLayout/LeftSection";

function DashboardLayout() {
  return (
    <div className="bg-ui-base text-ui-text h-dvh overflow-hidden flex justify-center">
      <div className="w-full max-w-7xl flex">
        <LeftSection />
        <Outlet />
      </div>
    </div>
  );
}

export default DashboardLayout;

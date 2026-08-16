import { Outlet } from "react-router-dom";
import LeftSection from "@/layout/DashboardLayout/LeftSection";

function DashboardLayout() {
  return (
    <div className="bg-ui-base text-ui-text h-dvh w-full overflow-hidden p-3 sm:p-4 lg:p-5 flex justify-center">
      <div className="w-full max-w-[1380px] h-full flex gap-3.5 lg:gap-4.5 min-w-0">
        <LeftSection />
        <Outlet />
      </div>
    </div>
  );
}

export default DashboardLayout;

import { Outlet } from "react-router-dom";
import LeftSection from "../components/Dashboard/LeftSection";

function DashboardLayout() {
  return (
    <div className="bg-ui-base text-ui-text min-h-screen flex">
      <div className="w-[10%]" />
      <div className="w-[80%] flex h-screen">
        <div className="w-[25%] h-full">
          <LeftSection />
        </div>
        <Outlet />
      </div>
      <div className="w-[10%]" />
    </div>
  );
}

export default DashboardLayout;

import { Outlet } from "react-router-dom";
import LeftSection from "../components/Dashboard/LeftSection";

function DashboardLayout() {
  return (
    <div className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 min-h-screen flex">
      <div className="w-[15%]" />
      <div className="w-[70%] flex h-screen">
        <div className="w-[20%] h-full">
          <LeftSection />
        </div>
        <Outlet />
      </div>
      <div className="w-[15%]" />
    </div>
  );
}

export default DashboardLayout;

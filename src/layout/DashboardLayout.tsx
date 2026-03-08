import { Outlet } from "react-router-dom";
import LeftSection from "../components/Dashboard/LeftSection";

function DashboardLayout() {
  return (
    <div className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 min-h-screen flex">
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

import LeftSection from "../components/Dashboard/LeftSection";
import { Outlet } from "react-router-dom";

function AppLayout() {
  return (
    <div className="flex min-h-screen w-full bg-zinc-50 dark:bg-zinc-900">
      <div className="sticky top-0 h-screen">
        <LeftSection />
      </div>
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;

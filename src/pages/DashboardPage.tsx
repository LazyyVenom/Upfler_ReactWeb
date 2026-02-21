import LeftSection from "../components/Dashboard/LeftSection";
import RightSection from "../components/Dashboard/RightSection";
import MainSection from "../components/Dashboard/MainSection";

// useEffect(() => {
//     fetchUserData();
//   }, [fetchUserData]);


function Dashboard() {
  return (
    <div className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 min-h-screen flex">
      <div className="w-[15%]" />
      <div className="w-[70%] flex h-screen">
        <div className="w-[20%] h-full">
          <LeftSection />
        </div>
        <div className="w-[55%] h-full overflow-y-auto">
          <MainSection />
        </div>
        <div className="w-[25%] h-full">
          <RightSection />
        </div>
      </div>
      <div className="w-[15%]" />
    </div>
  );
}

export default Dashboard;

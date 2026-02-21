// import { useUserDataStore } from "../store/userDataStore";
// import { useEffect } from "react";
import LeftSection from "../components/Dashboard/LeftSection";
import RightSection from "../components/Dashboard/RightSection";
import MainSection from "../components/Dashboard/MainSection";

// function Dashboard() {
//   const { first_name, last_name, email, username, loading, fetchUserData } =
//     useUserDataStore();

//   useEffect(() => {
//     fetchUserData();
//   }, [fetchUserData]);

//   return (
//     <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 transition-colors duration-200">
//       {/* Content */}
//       <main className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-6">
//         <div>
//           <h2 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-1">
//             Welcome back{!loading && first_name ? `, ${first_name}` : ""}!
//           </h2>
//           <p className="text-zinc-500 dark:text-zinc-400">
//             Here's your account overview.
//           </p>
//         </div>

//         {/* User info card */}
//         {loading ? (
//           <div className="text-zinc-400 dark:text-zinc-500">
//             Loading your info...
//           </div>
//         ) : (
//           <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-700 divide-y divide-zinc-100 dark:divide-zinc-700">
//             <div className="flex items-center justify-between px-6 py-4">
//               <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
//                 Full Name
//               </span>
//               <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
//                 {first_name} {last_name}
//               </span>
//             </div>
//             <div className="flex items-center justify-between px-6 py-4">
//               <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
//                 Username
//               </span>
//               <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
//                 @{username}
//               </span>
//             </div>
//             <div className="flex items-center justify-between px-6 py-4">
//               <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
//                 Email
//               </span>
//               <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
//                 {email}
//               </span>
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }

function Dashboard() {
  return (
    <div className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100  min-h-screen flex">
      <div className="w-[15%]" />
      <div className="w-[70%] flex h-screen">
        <div className="w-[20%] h-full">
          <LeftSection />
        </div>
        <div className="w-[55%] h-full">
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

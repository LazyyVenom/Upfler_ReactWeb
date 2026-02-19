import { useAuthStore } from "../store/authStore";
import { useUserDataStore } from "../store/userDataStore";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

function Dashboard() {
  const logout = useAuthStore((state) => state.logout);
  const { first_name, last_name, email, username, loading, fetchUserData } =
    useUserDataStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-800">LOA</h1>
        <div className="flex items-center gap-4">
          {!loading && (
            <span className="text-zinc-600 text-sm">
              {first_name} {last_name}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-zinc-700 transition"
          >
            Log Out
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h2 className="text-3xl font-bold text-zinc-800 mb-2">
          Welcome back{!loading && first_name ? `, ${first_name}` : ""}!
        </h2>
        <p className="text-zinc-500 mb-10">Here's your account overview.</p>

        {loading ? (
          <div className="text-zinc-400">Loading your info...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 font-medium">Full Name</span>
              <span className="text-zinc-800 font-semibold">
                {first_name} {last_name}
              </span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 font-medium">Username</span>
              <span className="text-zinc-800 font-semibold">@{username}</span>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm text-zinc-500 font-medium">Email</span>
              <span className="text-zinc-800 font-semibold">{email}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;

import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

function Dashboard() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const navigate = useNavigate();

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
    }
  }, [accessToken, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold mb-4">Welcome to your Dashboard!</h1>
      <p className="text-xl mb-8">
        You are logged in. Here you can see your user info and stats.
      </p>
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-2">User Info</h2>
        <p className="text-lg">
          Access Token:{" "}
          <span className="break-all text-zinc-600">{accessToken}</span>
        </p>
        {/* Add more user info here as needed */}
      </div>
    </div>
  );
}

export default Dashboard;

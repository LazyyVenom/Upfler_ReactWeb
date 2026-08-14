import { setAuthHandlers } from "@/core/api/client";
import { useAuthStore } from "@/features/auth/store/authStore";
import { Router } from "@/app/Router";

setAuthHandlers({
  onRefresh: (accessToken, refreshToken) => {
    const { setAccessToken, setRefreshToken } = useAuthStore.getState();
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
  },
  onFailure: () => useAuthStore.getState().logout(),
});

function App() {
  return <Router />;
}

export default App;

import { setAuthHandlers } from "@/core/api/client";
import { useAuthStore } from "@/features/auth/store/authStore";
import { Router } from "@/app/Router";
import { ToastViewport } from "@/shared/components/Toast";

setAuthHandlers({
  onRefresh: (accessToken) => useAuthStore.getState().setAccessToken(accessToken),
  onFailure: () => useAuthStore.getState().logout(),
});

window.addEventListener("storage", (event) => {
  if (event.key === "access_token" || event.key === null) {
    useAuthStore.getState().syncFromStorage();
  }
});

function App() {
  return (
    <>
      <Router />
      <ToastViewport />
    </>
  );
}

export default App;

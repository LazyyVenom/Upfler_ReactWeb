import { setAuthHandlers } from "@/core/api/client";
import { useAuthStore, tokenUserId } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { identifyUser } from "@/lib/analytics";
import { Router } from "@/app/Router";
import { primeSession } from "@/core/session/primeSession";
import { ToastViewport } from "@/shared/components/Toast";
import { OfflineBanner } from "@/shared/components/Failure";
import { UpdatePrompt } from "@/shared/components/UpdatePrompt";

setAuthHandlers({
  onRefresh: (accessToken) => useAuthStore.getState().setAccessToken(accessToken),
  onFailure: () => useAuthStore.getState().logout(),
});

primeSession(window.location.pathname);

function syncIdentity() {
  const id = tokenUserId(useAuthStore.getState().accessToken);
  if (id) identifyUser(id, useUserDataStore.getState().username || null);
}

syncIdentity();
useAuthStore.subscribe(syncIdentity);
useUserDataStore.subscribe((state, prev) => {
  if (state.username !== prev.username) syncIdentity();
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
      <OfflineBanner />
      <UpdatePrompt />
    </>
  );
}

export default App;

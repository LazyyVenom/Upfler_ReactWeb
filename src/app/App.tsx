import { Suspense } from "react";
import { setAuthHandlers } from "@/core/api/client";
import { useAuthStore, tokenUserId } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { identifyUser } from "@/lib/analytics";
import { Router } from "@/app/Router";
import { primeSession } from "@/core/session/primeSession";
import { lazyPage } from "@/shared/utils/lazyPage";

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

const ToastViewport = lazyPage(() =>
  import("@/shared/components/Toast/ToastViewport").then((m) => ({ default: m.ToastViewport })),
);
const OfflineBanner = lazyPage(() => import("@/shared/components/Failure/OfflineBanner"));
const UpdatePrompt = lazyPage(() => import("@/shared/components/UpdatePrompt/UpdatePrompt"));

function App() {
  return (
    <>
      <Router />
      <Suspense fallback={null}>
        <ToastViewport />
        <OfflineBanner />
        <UpdatePrompt />
      </Suspense>
    </>
  );
}

export default App;

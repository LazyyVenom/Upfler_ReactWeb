import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "@/app/App.tsx";
import { initTheme } from "@/shared/store/themeStore";
import { initAccent } from "@/shared/store/accentStore";
import { initAnalytics } from "@/lib/analytics";
import { captureGoogleCallbackParams } from "@/features/auth/utils/googlePkce";
import { installChunkReloadRecovery } from "@/shared/utils/lazyPage";
import { preloadInitialRoute } from "@/app/routePages";
import { prepareCaches, startServiceWorker } from "@/core/cache/boot";

installChunkReloadRecovery();
captureGoogleCallbackParams();
initAnalytics();
const { rapidRefresh } = prepareCaches();

const loggedIn = Boolean(localStorage.getItem("access_token"));
const initialRoute = preloadInitialRoute(window.location.pathname, loggedIn);

initTheme();
initAccent();
[
  "upfler-custom-progress-trackers",
  "upfler-custom-units",
  "upfler_timer_history",
  "upfler-timer-settings",
].forEach((key) => localStorage.removeItem(key));

function render() {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <div className="bg-ui-surface text-ui-text">
        <App />
      </div>
    </StrictMode>,
  );
}

if (initialRoute && !loggedIn && window.location.pathname === "/") {
  initialRoute.then(render, render);
} else {
  render();
}

startServiceWorker(rapidRefresh);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "@/app/App.tsx";
import { initTheme } from "@/shared/store/themeStore";
import { initAccent } from "@/shared/store/accentStore";
import { initAnalytics } from "@/lib/analytics";
import { captureGoogleCallbackParams } from "@/features/auth/utils/googlePkce";

captureGoogleCallbackParams();
initAnalytics();

initTheme();
initAccent();
[
  "upfler-custom-progress-trackers",
  "upfler-custom-units",
  "upfler_timer_history",
  "upfler-timer-settings",
].forEach((key) => localStorage.removeItem(key));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="bg-ui-surface text-ui-text">
      <App />
    </div>
  </StrictMode>,
);

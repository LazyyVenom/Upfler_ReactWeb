import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "@/app/App.tsx";
import { initTheme } from "@/shared/store/themeStore";
import { initAccent } from "@/shared/store/accentStore";

initTheme();
initAccent();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="bg-ui-surface text-ui-text">
      <App />
    </div>
  </StrictMode>,
);

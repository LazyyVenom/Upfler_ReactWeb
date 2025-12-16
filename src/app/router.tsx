import { BrowserRouter } from "react-router-dom";
import { HomeRoutes } from "./routes/HomeRoutes.tsx";

export function Router() {
  return (
    <BrowserRouter>
      <HomeRoutes></HomeRoutes>
    </BrowserRouter>
  );
}

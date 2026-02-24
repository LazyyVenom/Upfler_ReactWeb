import { BrowserRouter } from "react-router-dom";
import { HomeRoutes } from "./routes/HomeRoutes";
import DashboardRoutes from "./routes/DashboardRoutes";

export function Router() {
  return (
    <BrowserRouter>
      <HomeRoutes></HomeRoutes>
      <DashboardRoutes></DashboardRoutes>
    </BrowserRouter>
  );
}

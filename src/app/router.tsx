import { BrowserRouter } from "react-router-dom";
import { HomeRoutes } from "./routes/HomeRoutes";


export function Router() {
  return (
    <BrowserRouter>
      <HomeRoutes></HomeRoutes>
    </BrowserRouter>
  );
}

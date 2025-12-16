import { BrowserRouter } from "react-router-dom";
import { HomeRoutes } from "./routes/Home";


export function Router() {
  return (
    <BrowserRouter>
      <HomeRoutes></HomeRoutes>
    </BrowserRouter>
  );
}

import { BrowserRouter } from "react-router-dom";
import HomeRoutes from "./routes/HomeRoutes";

export default function Router() {
  return (
    <BrowserRouter>
      <HomeRoutes></HomeRoutes>
    </BrowserRouter>
  );
}

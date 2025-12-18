import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage";

export function HomeRoutes() {
  return (
    <Routes>
      <Route path="/" Component={HomePage}></Route>
    </Routes>
  );
}

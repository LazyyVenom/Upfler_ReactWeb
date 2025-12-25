import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage";
import LoginPage from "../../pages/LoginPage";

export function HomeRoutes() {
  return (
    <Routes>
      <Route path="/" Component={HomePage}></Route>
      <Route path="/login" Component={LoginPage}></Route>
    </Routes>
  );
}

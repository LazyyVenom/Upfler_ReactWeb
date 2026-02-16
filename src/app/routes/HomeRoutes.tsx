import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage";
import LoginPage from "../../pages/LoginPage";
import SignupPage from "../../pages/SignupPage";

import GoogleCallbackPage from "../../pages/GoogleCallbackPage";
import DashboardPage from "../../pages/DashboardPage";

export function HomeRoutes() {
  return (
    <Routes>
      <Route path="/" Component={HomePage}></Route>
      <Route path="/login" Component={LoginPage}></Route>
      <Route path="/signup" Component={SignupPage}></Route>
      <Route path="/google-callback" Component={GoogleCallbackPage}></Route>
      <Route path="/dashboard" Component={DashboardPage}></Route>
    </Routes>
  );
}

import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage";
import LoginPage from "../../pages/LoginPage";
import SignupPage from "../../pages/SignupPage";
import GoogleCallbackPage from "../../pages/GoogleCallbackPage";
import { PublicOnlyRoute } from "../../components/PublicOnlyRoute";

export function HomeRoutes() {
  return (
    <Routes>
      <Route path="/" Component={HomePage} />
      <Route path="/google-callback" Component={GoogleCallbackPage} />

      {/* Redirect to /dashboard if already authenticated */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" Component={LoginPage} />
        <Route path="/signup" Component={SignupPage} />
      </Route>
    </Routes>
  );
}

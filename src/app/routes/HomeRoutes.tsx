import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage";
// import LoginPage from "../../pages/LoginPage";
// import SignupPage from "../../pages/SignupPage";
import ComingSoonPage from "../../components/HomePage/ComingSoon";

export function HomeRoutes() {
  return (
    <Routes>
      <Route path="/" Component={HomePage}></Route>
      <Route path="/login" Component={ComingSoonPage}></Route>
      <Route path="/signup" Component={ComingSoonPage}></Route>
    </Routes>
  );
}

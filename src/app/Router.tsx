import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import GoogleCallbackPage from "../pages/GoogleCallbackPage";
import { PublicOnlyRoute } from "../components/PublicOnlyRoute";
import { ProtectedRoute } from "../components/ProtectedRoute";
import HabitTemplatePage from "../pages/HabitTemplatePage";
import SocialPage from "../pages/SocialPage";
import NotificationsPage from "../pages/NotificationsPage";
import UpgradePage from "../pages/UpgradePage";
import LeaderboardsPage from "../pages/LeaderboardsPage";
import SavedPage from "../pages/SavedPage";
import LearningsPage from "../pages/LearningsPage";
import TasksPage from "../pages/TasksPage";
import DashboardLayout from "../layout/DashboardLayout";
import DashboardPage from "../pages/DashboardPage";
import HabitTemplateModal from "../components/Dashboard/Habits/HabitTemplateModal";
import NotFoundPage from "../pages/NotFoundPage";
import HabitTemplateCreateModal from "../components/Dashboard/Habits/HabitTemplateCreateModal";
import UserPage from "../pages/UserPage";
import OtherPageLayout from "../layout/OtherPageLayout";

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/google-callback" element={<GoogleCallbackPage />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/habits" element={<HabitTemplatePage />}>
              <Route path="create" element={<HabitTemplateCreateModal />} />
              <Route path=":habit_id" element={<HabitTemplateModal />} />
            </Route>
            <Route path="/social" element={<SocialPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="/leaderboards" element={<LeaderboardsPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/learnings" element={<LearningsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
          </Route>
        </Route>
        <Route element={<OtherPageLayout />}>
          <Route path="/u/:username" element={<UserPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

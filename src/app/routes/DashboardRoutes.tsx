import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import HabitTemplatePage from "../../pages/HabitTemplatePage";
import GroupsPage from "../../pages/GroupsPage";
import NotificationsPage from "../../pages/NotificationsPage";
import UpgradePage from "../../pages/UpgradePage";
import LeaderboardsPage from "../../pages/LeaderboardsPage";
import SavedPage from "../../pages/SavedPage";
import LearningsPage from "../../pages/LearningsPage";
import TasksPage from "../../pages/TasksPage";
import DashboardLayout from "../../layout/DashboardLayout";
import DashboardPage from "../../pages/DashboardPage";

function DashboardRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout/>}>
          <Route path="/dashboard" Component={DashboardPage} />
          <Route path="/habits" Component={HabitTemplatePage} />
          <Route path="/groups" Component={GroupsPage} />
          <Route path="/notifications" Component={NotificationsPage} />
          <Route path="/upgrade" Component={UpgradePage} />
          <Route path="/leaderboards" Component={LeaderboardsPage} />
          <Route path="/saved" Component={SavedPage} />
          <Route path="/learnings" Component={LearningsPage} />
          <Route path="/tasks" Component={TasksPage} />
        </Route>
      </Route>
    </Routes>
  );
}

export default DashboardRoutes;

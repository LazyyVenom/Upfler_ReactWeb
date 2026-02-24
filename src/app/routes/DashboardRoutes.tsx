import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import HabitTemplatePage from "../../pages/HabitTemplatePage";

function DashboardRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/habits" Component={HabitTemplatePage} />
      </Route>
    </Routes>
  );
}

export default DashboardRoutes;

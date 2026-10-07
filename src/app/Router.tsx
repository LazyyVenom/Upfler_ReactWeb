import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { PublicOnlyRoute } from "@/core/guards/PublicOnlyRoute";
import { ProtectedRoute } from "@/core/guards/ProtectedRoute";
import ErrorBoundary from "@/shared/components/ErrorBoundary/ErrorBoundary";
import PageSkeleton from "@/shared/components/PageSkeleton/PageSkeleton";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const HomePage = lazy(() => import("@/pages/HomePage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const SignupPage = lazy(() => import("@/pages/SignupPage"));
const GoogleCallbackPage = lazy(() => import("@/pages/GoogleCallbackPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const HabitTemplatePage = lazy(() => import("@/pages/HabitTemplatePage"));
const TasksPage = lazy(() => import("@/pages/TasksPage"));
const NotificationsPage = lazy(() => import("@/pages/NotificationsPage"));
const UpgradePage = lazy(() => import("@/pages/UpgradePage"));
const LeaderboardsPage = lazy(() => import("@/pages/LeaderboardsPage"));
const SavedPage = lazy(() => import("@/pages/SavedPage"));
const ProgressPage = lazy(() => import("@/pages/ProgressPage"));
const TimerPage = lazy(() => import("@/pages/TimerPage"));
const LearningsPage = lazy(() => import("@/pages/LearningsPage"));
const PetsPage = lazy(() => import("@/pages/PetsPage"));
const TreasurePage = lazy(() => import("@/pages/TreasurePage"));
const YouPage = lazy(() => import("@/pages/YouPage"));
const UserPage = lazy(() => import("@/pages/UserPage"));
const FollowListPage = lazy(() => import("@/pages/FollowListPage"));
const HabitDetailPage = lazy(() => import("@/pages/HabitDetailPage"));
const BlogListPage = lazy(() => import("@/pages/BlogListPage"));
const BlogPostPage = lazy(() => import("@/pages/BlogPostPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const DashboardLayout = lazy(
  () => import("@/layout/DashboardLayout/DashboardLayout"),
);
const OtherPageLayout = lazy(
  () => import("@/layout/ProfileLayout/ProfileLayout"),
);
const HabitTemplateModal = lazy(
  () => import("@/features/habits/components/HabitTemplateModal"),
);
const HabitTemplateCreateModal = lazy(
  () => import("@/features/habits/components/HabitTemplateCreateModal"),
);

export function Router() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/blogs" element={<BlogListPage />} />
            <Route path="/blogs/:slug" element={<BlogPostPage />} />
            <Route path="/google-callback" element={<GoogleCallbackPage />} />
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/home" element={<DashboardPage />} />
                <Route
                  path="/dashboard"
                  element={<Navigate to="/home" replace />}
                />
                <Route path="/habits" element={<HabitTemplatePage />}>
                  <Route path="create" element={<HabitTemplateCreateModal />} />
                  <Route path=":habit_id" element={<HabitTemplateModal />} />
                </Route>
                <Route
                  path="/social"
                  element={<Navigate to="/home" replace />}
                />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/upgrade" element={<UpgradePage />} />
                <Route path="/leaderboards" element={<LeaderboardsPage />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/progress" element={<ProgressPage />} />
                <Route path="/timer" element={<TimerPage />} />
                <Route
                  path="/pomodoro"
                  element={<Navigate to="/timer" replace />}
                />
                <Route
                  path="/focus"
                  element={<Navigate to="/timer" replace />}
                />
                <Route path="/learnings" element={<LearningsPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/pets" element={<PetsPage />} />
                <Route path="/treasures" element={<TreasurePage />} />
                <Route
                  path="/settings"
                  element={<Navigate to="/you" replace />}
                />
                <Route path="/you" element={<YouPage />} />
              </Route>
            </Route>
            <Route element={<OtherPageLayout />}>
              <Route path="/u/:username" element={<UserPage />} />
              <Route
                path="/u/:username/followers"
                element={<FollowListPage mode="followers" />}
              />
              <Route
                path="/u/:username/following"
                element={<FollowListPage mode="following" />}
              />
              <Route path="/h/:habit_id" element={<HabitDetailPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default Router;

import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useParams,
  Navigate,
} from "react-router-dom";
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

function SignupRedirect() {
  const { search, state } = useLocation();
  return <Navigate to={{ pathname: "/login", search }} state={state} replace />;
}

function AliasRedirect({ to, param }: { to: string; param?: string }) {
  const params = useParams();
  const { search, hash } = useLocation();
  const pathname = param ? `${to}/${params[param] ?? ""}` : to;
  return <Navigate to={{ pathname, search, hash }} replace />;
}

const HomePage = lazy(() => import("@/pages/HomePage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const GoogleCallbackPage = lazy(() => import("@/pages/GoogleCallbackPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const HabitTemplatePage = lazy(() => import("@/pages/HabitTemplatePage"));
const TasksPage = lazy(() => import("@/pages/TasksPage"));
const NotificationsPage = lazy(() => import("@/pages/NotificationsPage"));
// const LeaderboardsPage = lazy(() => import("@/pages/LeaderboardsPage"));
const SavedPage = lazy(() => import("@/pages/SavedPage"));
const PostPage = lazy(() => import("@/pages/PostPage"));
const LearningPage = lazy(() => import("@/pages/LearningPage"));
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
            <Route path="/p/:post_id" element={<PostPage />} />
            <Route path="/l/:learning_id" element={<LearningPage />} />
            <Route
              path="/posts/:post_id"
              element={<AliasRedirect to="/p" param="post_id" />}
            />
            <Route
              path="/users/:username"
              element={<AliasRedirect to="/u" param="username" />}
            />
            <Route
              path="/treasure"
              element={<AliasRedirect to="/treasures" />}
            />
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupRedirect />} />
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
                </Route>
                <Route path="/notifications" element={<NotificationsPage />} />
                {/* Leaderboards disabled for now
                <Route path="/leaderboards" element={<LeaderboardsPage />} /> */}
                <Route
                  path="/leaderboards"
                  element={<Navigate to="/home" replace />}
                />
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
                <Route path="/you" element={<YouPage />} />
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
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default Router;

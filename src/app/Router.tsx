import { lazy, Suspense, useEffect, type ReactNode } from "react";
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
import { PetLoadingScreen } from "@/features/pets/components/PetLoadingScreen";
import HomePage from "@/pages/HomePage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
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
const YouPage = lazy(() => import("@/pages/YouPage"));
const UserPage = lazy(() => import("@/pages/UserPage"));
const FollowListPage = lazy(() => import("@/pages/FollowListPage"));
const HabitDetailPage = lazy(() => import("@/pages/HabitDetailPage"));
const HabitCatalogPage = lazy(() => import("@/pages/HabitCatalogPage"));
const UserHabitPage = lazy(() => import("@/pages/UserHabitPage"));
const BlogListPage = lazy(() => import("@/pages/BlogListPage"));
const BlogPostPage = lazy(() => import("@/pages/BlogPostPage"));
const LegalPage = lazy(() => import("@/pages/LegalPage"));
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

function BlankPage() {
  return <div className="min-h-screen bg-ui-base" />;
}

export function Router() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <RouteErrorBoundary>
        <Suspense fallback={<PetLoadingScreen />}>
          <Routes>
            <Route
              path="/blogs"
              element={
                <Suspense fallback={<BlankPage />}>
                  <BlogListPage />
                </Suspense>
              }
            />
            <Route
              path="/blogs/:slug"
              element={
                <Suspense fallback={<BlankPage />}>
                  <BlogPostPage />
                </Suspense>
              }
            />
            <Route
              path="/privacy"
              element={
                <Suspense fallback={<BlankPage />}>
                  <LegalPage docKey="privacy" />
                </Suspense>
              }
            />
            <Route
              path="/terms"
              element={
                <Suspense fallback={<BlankPage />}>
                  <LegalPage docKey="terms" />
                </Suspense>
              }
            />
            <Route
              path="/support"
              element={
                <Suspense fallback={<BlankPage />}>
                  <LegalPage docKey="support" />
                </Suspense>
              }
            />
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
              path="/h/:habit_id"
              element={<AliasRedirect to="/habits" param="habit_id" />}
            />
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
              <Route
                path="/u/:username/h/:habit_id"
                element={<UserHabitPage />}
              />
              <Route path="/habits/:habit_id" element={<HabitDetailPage />} />
            </Route>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupRedirect />} />
            </Route>
            <Route
              element={
                <ProtectedRoute
                  anonymous={{ path: "/habits", element: <HabitCatalogPage /> }}
                />
              }
            >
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
                <Route path="/you" element={<YouPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}

export default Router;

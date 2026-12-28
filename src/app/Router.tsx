import { Suspense, useEffect, type ReactNode } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Outlet,
  Route,
  useLocation,
  useParams,
  Navigate,
} from "react-router-dom";
import { PublicOnlyRoute } from "@/core/guards/PublicOnlyRoute";
import { useAuthStore } from "@/features/auth/store/authStore";
import { ProtectedRoute } from "@/core/guards/ProtectedRoute";
import ErrorBoundary from "@/shared/components/ErrorBoundary/ErrorBoundary";
import { PetLoadingScreen } from "@/features/pets/components/PetLoadingScreen";
import {
  HomePage,
  LoginPage,
  GoogleCallbackPage,
  DashboardPage,
  HabitTemplatePage,
  TasksPage,
  NotificationsPage,
  SavedPage,
  PostPage,
  LearningPage,
  ProgressPage,
  TimerPage,
  LearningsPage,
  PetsPage,
  YouPage,
  NearPage,
  UserPage,
  FollowListPage,
  HabitDetailPage,
  HabitCatalogPage,
  UserHabitPage,
  BlogListPage,
  BlogPostPage,
  LegalPage,
  NotFoundPage,
  DashboardLayout,
  OtherPageLayout,
  HabitTemplateCreateModal,
} from "@/app/routePages";
import { UpdateOnNavigate } from "@/shared/components/UpdatePrompt/UpdateOnNavigate";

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
  const signupState = state && typeof state === "object" ? { ...state, signup: true } : { signup: true };
  return <Navigate to={{ pathname: "/login", search }} state={signupState} replace />;
}

function AliasRedirect({ to, param }: { to: string; param?: string }) {
  const params = useParams();
  const { search, hash } = useLocation();
  const pathname = param ? `${to}/${params[param] ?? ""}` : to;
  return <Navigate to={{ pathname, search, hash }} replace />;
}

function AppShell() {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  return isLoggedIn ? <DashboardLayout /> : <Outlet />;
}

function BlankPage() {
  return <div className="min-h-screen bg-ui-base" />;
}

function RootShell() {
  return (
    <>
      <ScrollToTop />
      <UpdateOnNavigate />
      <RouteErrorBoundary>
        <Suspense fallback={<PetLoadingScreen />}>
          <Outlet />
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RootShell />}>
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
      <Route element={<PublicOnlyRoute />}>
        <Route
          path="/"
          element={
            <Suspense fallback={<BlankPage />}>
              <HomePage />
            </Suspense>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupRedirect />} />
      </Route>
      <Route element={<AppShell />}>
      <Route path="/p/:post_id" element={<PostPage />} />
      <Route path="/l/:learning_id" element={<LearningPage />} />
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
      <Route
        element={
          <ProtectedRoute
            anonymous={{ path: "/habits", element: <HabitCatalogPage /> }}
          />
        }
      >
          <Route path="/home" element={<DashboardPage />} />
          <Route
            path="/dashboard"
            element={<Navigate to="/home" replace />}
          />
          <Route path="/habits" element={<HabitTemplatePage />}>
            <Route path="create" element={<HabitTemplateCreateModal />} />
          </Route>
          <Route path="/notifications" element={<NotificationsPage />} />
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
          <Route path="/near" element={<NearPage />} />
      </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>,
  ),
);

export function Router() {
  return <RouterProvider router={router} />;
}

export default Router;

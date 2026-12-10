import { initialRouteModules, type RouteModule } from "@/app/initialRoute";
import { lazyPage } from "@/shared/utils/lazyPage";

export const HomePage = lazyPage(() => import("@/pages/HomePage"));
export const LoginPage = lazyPage(() => import("@/pages/LoginPage"));
export const GoogleCallbackPage = lazyPage(() => import("@/pages/GoogleCallbackPage"));
export const DashboardPage = lazyPage(() => import("@/pages/DashboardPage"));
export const HabitTemplatePage = lazyPage(() => import("@/pages/HabitTemplatePage"));
export const TasksPage = lazyPage(() => import("@/pages/TasksPage"));
export const NotificationsPage = lazyPage(() => import("@/pages/NotificationsPage"));
// export const LeaderboardsPage = lazyPage(() => import("@/pages/LeaderboardsPage"));
export const SavedPage = lazyPage(() => import("@/pages/SavedPage"));
export const PostPage = lazyPage(() => import("@/pages/PostPage"));
export const LearningPage = lazyPage(() => import("@/pages/LearningPage"));
export const ProgressPage = lazyPage(() => import("@/pages/ProgressPage"));
export const TimerPage = lazyPage(() => import("@/pages/TimerPage"));
export const LearningsPage = lazyPage(() => import("@/pages/LearningsPage"));
export const PetsPage = lazyPage(() => import("@/pages/PetsPage"));
export const YouPage = lazyPage(() => import("@/pages/YouPage"));
export const UserPage = lazyPage(() => import("@/pages/UserPage"));
export const FollowListPage = lazyPage(() => import("@/pages/FollowListPage"));
export const HabitDetailPage = lazyPage(() => import("@/pages/HabitDetailPage"));
export const HabitCatalogPage = lazyPage(() => import("@/pages/HabitCatalogPage"));
export const UserHabitPage = lazyPage(() => import("@/pages/UserHabitPage"));
export const BlogListPage = lazyPage(() => import("@/pages/BlogListPage"));
export const BlogPostPage = lazyPage(() => import("@/pages/BlogPostPage"));
export const LegalPage = lazyPage(() => import("@/pages/LegalPage"));
export const NotFoundPage = lazyPage(() => import("@/pages/NotFoundPage"));

export const DashboardLayout = lazyPage(() => import("@/layout/DashboardLayout/DashboardLayout"));
export const OtherPageLayout = lazyPage(() => import("@/layout/ProfileLayout/ProfileLayout"));
export const HabitTemplateCreateModal = lazyPage(
  () => import("@/features/habits/components/HabitTemplateCreateModal"),
);

type Preloadable = { preload: () => Promise<unknown> };

const ROUTE_MODULES: Record<RouteModule, Preloadable> = {
  HomePage,
  LoginPage,
  GoogleCallbackPage,
  HabitCatalogPage,
  DashboardLayout,
  ProfileLayout: OtherPageLayout,
  DashboardPage,
  HabitTemplatePage,
  NotificationsPage,
  SavedPage,
  ProgressPage,
  TimerPage,
  LearningsPage,
  TasksPage,
  PetsPage,
  YouPage,
  FollowListPage,
  UserHabitPage,
  UserPage,
  HabitDetailPage,
};

export function preloadInitialRoute(pathname: string, loggedIn: boolean): Promise<unknown> | null {
  const modules = initialRouteModules(pathname, loggedIn);
  if (!modules) return null;
  return Promise.all(modules.map((name) => ROUTE_MODULES[name].preload()));
}

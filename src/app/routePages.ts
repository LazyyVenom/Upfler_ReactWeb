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

const DASHBOARD_PAGES: Record<string, Preloadable> = {
  "/home": DashboardPage,
  "/habits": HabitTemplatePage,
  "/habits/create": HabitTemplatePage,
  "/notifications": NotificationsPage,
  "/saved": SavedPage,
  "/progress": ProgressPage,
  "/timer": TimerPage,
  "/learnings": LearningsPage,
  "/tasks": TasksPage,
  "/pets": PetsPage,
  "/you": YouPage,
};

const PROFILE_PAGES: [RegExp, Preloadable][] = [
  [/^\/u\/[^/]+\/(followers|following)$/, FollowListPage],
  [/^\/u\/[^/]+\/h\/[^/]+$/, UserHabitPage],
  [/^\/u\/[^/]+$/, UserPage],
  [/^\/habits\/[^/]+$/, HabitDetailPage],
];

function both(...pages: Preloadable[]) {
  return Promise.all(pages.map((page) => page.preload()));
}

export function preloadInitialRoute(pathname: string, loggedIn: boolean): Promise<unknown> | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (path === "/" || path === "/login" || path === "/signup") {
    if (loggedIn) return both(DashboardLayout, DashboardPage);
    return path === "/" ? HomePage.preload() : LoginPage.preload();
  }
  if (path === "/google-callback") return GoogleCallbackPage.preload();
  const dashboard = DASHBOARD_PAGES[path];
  if (dashboard) {
    if (loggedIn) return both(DashboardLayout, dashboard);
    return path === "/habits" ? HabitCatalogPage.preload() : LoginPage.preload();
  }
  const profile = PROFILE_PAGES.find(([pattern]) => pattern.test(path));
  if (profile) return both(OtherPageLayout, profile[1]);
  return null;
}

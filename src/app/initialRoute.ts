export type RouteModule =
  | "HomePage"
  | "LoginPage"
  | "GoogleCallbackPage"
  | "HabitCatalogPage"
  | "DashboardLayout"
  | "ProfileLayout"
  | "DashboardPage"
  | "HabitTemplatePage"
  | "NotificationsPage"
  | "SavedPage"
  | "ProgressPage"
  | "TimerPage"
  | "LearningsPage"
  | "TasksPage"
  | "PetsPage"
  | "YouPage"
  | "NearPage"
  | "FollowListPage"
  | "UserHabitPage"
  | "UserPage"
  | "HabitDetailPage";

const DASHBOARD_PAGES: Record<string, RouteModule> = {
  "/home": "DashboardPage",
  "/habits": "HabitTemplatePage",
  "/habits/create": "HabitTemplatePage",
  "/notifications": "NotificationsPage",
  "/saved": "SavedPage",
  "/progress": "ProgressPage",
  "/timer": "TimerPage",
  "/learnings": "LearningsPage",
  "/tasks": "TasksPage",
  "/pets": "PetsPage",
  "/you": "YouPage",
  "/near": "NearPage",
};

const PROFILE_PAGES: [RegExp, RouteModule][] = [
  [/^\/u\/[^/]+\/(followers|following)$/, "FollowListPage"],
  [/^\/u\/[^/]+\/h\/[^/]+$/, "UserHabitPage"],
  [/^\/u\/[^/]+$/, "UserPage"],
  [/^\/habits\/[^/]+$/, "HabitDetailPage"],
];

export function initialRouteModules(pathname: string, loggedIn: boolean): RouteModule[] | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (path === "/" || path === "/login" || path === "/signup") {
    if (loggedIn) return ["DashboardLayout", "DashboardPage"];
    return [path === "/" ? "HomePage" : "LoginPage"];
  }
  if (path === "/google-callback") return ["GoogleCallbackPage"];
  const dashboard = DASHBOARD_PAGES[path];
  if (dashboard) {
    if (loggedIn) return ["DashboardLayout", dashboard];
    return [path === "/habits" ? "HabitCatalogPage" : "LoginPage"];
  }
  const profile = PROFILE_PAGES.find(([pattern]) => pattern.test(path));
  if (profile) {
    const shell: RouteModule[] = loggedIn ? ["DashboardLayout", "ProfileLayout"] : ["ProfileLayout"];
    return [...shell, profile[1]];
  }
  return null;
}

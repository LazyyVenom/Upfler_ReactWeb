import { endpoints } from "@/core/api/endpoints";
import { cancelPrefetch, prefetch } from "@/core/api/prefetch";
import {
  ALL_PAGES_SIZE,
  CATEGORIES_SIZE,
  FEED_PAGE_SIZE,
  SUGGESTED_USERS_SIZE,
  TEMPLATE_SIDEBAR_PAGE_SIZE,
  USER_POSTS_PAGE_SIZE,
} from "@/core/api/pageSizes";
import { apiPath, isUsername } from "@/core/api/path";
import { DESKTOP_QUERY } from "@/shared/utils/breakpoints";

const allPages = { page: 1, size: ALL_PAGES_SIZE };

const DASHBOARD_PATHS = new Set([
  "/home",
  "/dashboard",
  "/habits",
  "/notifications",
  "/saved",
  "/progress",
  "/timer",
  "/learnings",
  "/tasks",
  "/pets",
  "/you",
]);

function primeDashboard() {
  prefetch(endpoints.me);
  prefetch(endpoints.mine_xp);
  prefetch(endpoints.notifications_unread_count);
  prefetch(endpoints.pets_me);
}

function primePage(path: string) {
  if (path === "/home" || path === "/dashboard") {
    prefetch(endpoints.social_feed, { filter: "all", page: 1, size: FEED_PAGE_SIZE });
    if (!window.matchMedia(DESKTOP_QUERY).matches) return;
    prefetch(endpoints.habits_me);
    prefetch(endpoints.goals_me, allPages);
    prefetch(endpoints.tasks_me, allPages);
    prefetch(endpoints.suggested_users, { size: SUGGESTED_USERS_SIZE });
  } else if (path === "/habits") {
    prefetch(endpoints.habits_me);
    prefetch(endpoints.categories, { size: CATEGORIES_SIZE });
    prefetch(endpoints.habits_templates_me, allPages);
    prefetch(endpoints.habits_templates, { page: 1, size: TEMPLATE_SIDEBAR_PAGE_SIZE });
  } else if (path === "/tasks") {
    prefetch(endpoints.tasks_me, allPages);
    prefetch(endpoints.tasks_me_stats);
  } else if (path === "/pets") {
    prefetch(endpoints.pets_species);
  }
}

function userPostsUrl(username: string): string {
  return apiPath(endpoints.social_users, username, "posts");
}

const USER_POSTS_PARAMS = { page: 1, size: USER_POSTS_PAGE_SIZE };

export function primeUserProfile(username: string) {
  try {
    prefetch(apiPath(endpoints.user_profile, username));
    prefetch(userPostsUrl(username), USER_POSTS_PARAMS);
  } catch {
    return;
  }
}

export function dropUserProfilePrefetch(username: string) {
  cancelPrefetch(userPostsUrl(username), USER_POSTS_PARAMS);
}

function primePath(target: string) {
  if (!localStorage.getItem("access_token")) return;
  const path = target.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (DASHBOARD_PATHS.has(path)) {
    primeDashboard();
    primePage(path);
    return;
  }
  const profile = /^\/u\/([^/]+)$/.exec(path);
  if (profile) {
    const username = decodeURIComponent(profile[1]);
    if (!isUsername(username)) return;
    prefetch(endpoints.me);
    primeUserProfile(username);
  }
}

export function primeSession(target: string) {
  try {
    primePath(target);
  } catch {
    return;
  }
}

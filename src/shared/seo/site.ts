export const SITE_URL = "https://upfler.com";
export const APP_STORE_URL = "https://apps.apple.com/app/id6840270279";
export const SITE_NAME = "UpFler";
export const DEFAULT_TITLE = "UpFler - Free Habit Tracker, Streaks & Progress Sharing";
export const DEFAULT_DESCRIPTION =
  "UpFler is a free habit tracker and progress-sharing app. Build daily habits, keep streaks, earn XP, raise a pet, focus with a timer and share real progress with friends on iPhone, Apple Watch and the web.";
export const DEFAULT_IMAGE = `${SITE_URL}/icon-light-1024.png`;
export const JSON_LD_ID = "upfler-page-jsonld";
export const LOGO_IMAGE = `${SITE_URL}/icon-light-512.png`;

export const HABITS_TITLE = "Habit Ideas & Templates to Track for Free | UpFler";
export const HABITS_DESCRIPTION =
  "Browse UpFler's habit templates for health, fitness, focus, learning and mindfulness. Pick a habit, set a daily, weekly or monthly target and track your streak for free.";

export const BLOGS_TITLE = "UpFler Blog - Habit Tracking, Consistency & Productivity Systems";
export const BLOGS_DESCRIPTION =
  "Master your habits, build consistency, and understand productivity systems with practical guides from UpFler.";

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export function summarize(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}\u2026`;
}

export const APP_SCHEMA = {
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, watchOS, Web",
  url: `${SITE_URL}/`,
  image: DEFAULT_IMAGE,
  description:
    "UpFler is a free habit tracker and progress-sharing app with streaks, XP and levels, a pet companion, a focus timer, tasks, learnings and a social feed.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const HOME_JSON_LD = [
  { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: LOGO_IMAGE,
  },
  { "@context": "https://schema.org", ...APP_SCHEMA },
];

export const NOT_FOUND_TITLE = `Page not found · ${SITE_NAME}`;
export const NOT_FOUND_DESCRIPTION = "This page doesn't exist on UpFler.";
export const NOT_FOUND_FILE = "404.html";

export const LOGIN_TITLE = "Sign in · UpFler";
export const SIGNUP_TITLE = "Sign up · UpFler";
export const AUTH_DESCRIPTION =
  "Sign in to UpFler or create a free account with Google to track habits, keep streaks and share your progress.";

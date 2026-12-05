import type { BlogPost } from "../src/features/blogs/types/blog";
import { blogPostPath } from "../src/features/blogs/seo/blogSeo";
import { LEGAL_DOC_LIST, LEGAL_UPDATED } from "../src/features/legal/content/legalDocs";
import { DEFAULT_DESCRIPTION, SITE_URL, absoluteUrl } from "../src/shared/seo/site";

export const FEATURES = [
  "Habit tracking with daily, weekly or monthly targets, streaks and a yearly activity heatmap",
  "XP, levels and tiers earned by logging habits and finishing tasks",
  "A pixel avatar to customise and a pet companion that grows as you stay consistent",
  "A focus timer with session history and stats",
  "Tasks, goals and custom progress trackers",
  "Learnings: short notes on what you learned, shareable as public pages",
  "A social feed of progress posts with reactions, follows, bookmarks and notifications",
  "Public, friends-only or private visibility for every habit, goal, task and learning",
  "Works on iPhone, Apple Watch and the web, with one-tap logging and streak complications on the watch face",
];

function latest(posts: BlogPost[]): string {
  return posts.map((p) => p.publishedAt).sort().at(-1) ?? "";
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function sitemapPages(posts: BlogPost[]): string {
  const newest = latest(posts);
  const entries: { loc: string; lastmod?: string }[] = [
    { loc: absoluteUrl("/"), lastmod: newest },
    { loc: absoluteUrl("/habits") },
    { loc: absoluteUrl("/blogs"), lastmod: newest },
    ...posts.map((post) => ({ loc: absoluteUrl(blogPostPath(post)), lastmod: post.publishedAt })),
    ...LEGAL_DOC_LIST.map((doc) => ({ loc: absoluteUrl(doc.path), lastmod: LEGAL_UPDATED })),
  ];
  const urls = entries
    .map(({ loc, lastmod }) =>
      [
        "  <url>",
        `    <loc>${xmlEscape(loc)}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        "  </url>",
      ].join("\n"),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function llmsTxt(posts: BlogPost[]): string {
  const lines = [
    "# UpFler",
    "",
    `> ${DEFAULT_DESCRIPTION} Sign-ups are open: join free with a Google account.`,
    "",
    "UpFler turns self-improvement into a shared, game-like routine without ads or algorithmic doomscrolling. It runs as an iPhone app with an Apple Watch companion (log habits and see streaks from the wrist and watch face complications) and as a web app at https://upfler.com.",
    "",
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
    "",
    "## Pages",
    "",
    `- [Home](${absoluteUrl("/")}): What UpFler is and what it offers`,
    `- [Habit templates](${absoluteUrl("/habits")}): Public catalog of habits you can start tracking`,
    `- [Blog](${absoluteUrl("/blogs")}): Articles on habit systems, streaks, focus and gamified self-improvement`,
    `- [Sign in](${absoluteUrl("/login")}): Join or sign in with Google`,
    ...LEGAL_DOC_LIST.map((doc) => `- [${doc.heading}](${absoluteUrl(doc.path)}): ${doc.description}`),
    "",
    "## Blog posts",
    "",
    ...posts.map((post) => `- [${post.title}](${absoluteUrl(blogPostPath(post))}): ${post.excerpt}`),
    "",
    "## Public profiles",
    "",
    `- ${SITE_URL}/u/{username}: A member's public profile with level, bio, interests, public habits and their streaks, goals, learnings and progress posts`,
    `- ${SITE_URL}/u/{username}/followers and ${SITE_URL}/u/{username}/following: Who a member follows and who follows them`,
    `- ${SITE_URL}/p/{post_id}: A single progress post`,
    `- ${SITE_URL}/l/{learning_id}: A single public learning`,
    "",
    "## Public habits",
    "",
    `- ${SITE_URL}/habits/{template_id}: A habit template with its category, unit and type`,
    `- ${SITE_URL}/u/{username}/h/{habit_id}: A member's public habit with current streak, longest streak, completion rate and activity heatmap`,
    "",
    "## Sitemaps",
    "",
    `- ${SITE_URL}/sitemap.xml lists every public page, profile, habit and post`,
    "",
  ];
  return lines.join("\n");
}

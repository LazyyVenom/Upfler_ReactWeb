import type { BlogPost } from "../src/features/blogs/types/blog";
import {
  blogListJsonLd,
  blogPostJsonLd,
  blogPostPath,
} from "../src/features/blogs/seo/blogSeo";
import {
  APP_SCHEMA,
  BLOGS_DESCRIPTION,
  BLOGS_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  DEFAULT_TITLE,
  HABITS_DESCRIPTION,
  HABITS_TITLE,
  HOME_JSON_LD,
  JSON_LD_ID,
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_TITLE,
  absoluteUrl,
} from "../src/shared/seo/site";
import {
  LEGAL_DOC_LIST,
  LEGAL_UPDATED,
  LEGAL_UPDATED_LABEL,
  inlineParts,
  type LegalBlock,
  type LegalDoc,
} from "../src/features/legal/content/legalDocs";
import { legalJsonLd } from "../src/features/legal/seo/legalSeo";
import { FEATURES } from "./content";

export interface PrerenderedPage {
  path: string;
  title: string;
  description: string;
  type: "website" | "article";
  jsonLd: object;
  body: string;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function link(path: string, label: string): string {
  return `<a href="${esc(path)}">${esc(label)}</a>`;
}

function postLinks(posts: BlogPost[]): string {
  return `<ul>${posts
    .map((post) => `<li>${link(blogPostPath(post), post.title)} - ${esc(post.excerpt)}</li>`)
    .join("")}</ul>`;
}

function headings(markdown: string): string[] {
  return markdown
    .split("\n")
    .map((line) => /^#{2,3}\s+(.+)$/.exec(line.trim())?.[1])
    .filter((heading): heading is string => Boolean(heading))
    .map((heading) => heading.replace(/[*_`]/g, "").trim());
}

const NAV = `<nav>${[
  link("/", "Home"),
  link("/habits", "Habits"),
  link("/blogs", "Blog"),
  link("/login", "Join UpFler"),
].join(" · ")}</nav>`;

const FOOTER = `<footer>${[
  link("/support", "Support"),
  link("/privacy", "Privacy Policy"),
  link("/terms", "Terms of Use"),
].join(" · ")}</footer>`;

function inline(text: string): string {
  return inlineParts(text)
    .map((part) => (part.href ? link(part.href, part.text) : esc(part.text)))
    .join("");
}

function legalBlock(block: LegalBlock): string {
  if (block.kind === "h3") return `<h3>${esc(block.text)}</h3>`;
  if (block.kind === "list") return `<ul>${block.items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`;
  return `<p>${inline(block.text)}</p>`;
}

function legalPage(doc: LegalDoc): PrerenderedPage {
  return {
    path: doc.path,
    title: doc.title,
    description: doc.description,
    type: "website",
    jsonLd: legalJsonLd(doc),
    body: wrap(
      `<article><h1>${esc(doc.heading)}</h1>` +
        `<p>Last updated <time datetime="${LEGAL_UPDATED}">${LEGAL_UPDATED_LABEL}</time></p>` +
        doc.intro.map((text) => `<p>${inline(text)}</p>`).join("") +
        doc.sections
          .map(
            (section) =>
              `<section id="${esc(section.id)}"><h2>${esc(section.heading)}</h2>${section.blocks.map(legalBlock).join("")}</section>`,
          )
          .join("") +
        `</article>`,
    ),
  };
}

function wrap(content: string): string {
  return `<main data-seo-fallback class="max-w-2xl mx-auto px-5 py-16 flex flex-col gap-4 text-sm text-ui-text">${NAV}${content}${FOOTER}</main>`;
}

export function prerenderedPages(posts: BlogPost[]): PrerenderedPage[] {
  const home: PrerenderedPage = {
    path: "/",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    type: "website",
    jsonLd: HOME_JSON_LD,
    body: wrap(
      `<h1>UpFler - Free Habit Tracker, Streaks &amp; Progress Sharing</h1>` +
        `<p>${esc(DEFAULT_DESCRIPTION)}</p>` +
        `<ul>${FEATURES.map((feature) => `<li>${esc(feature)}</li>`).join("")}</ul>` +
        `<p>${link("/login", "Join UpFler free with Google")} · ${link("/habits", "Browse habit templates")}</p>` +
        `<h2>From the blog</h2>${postLinks(posts)}`,
    ),
  };

  const habits: PrerenderedPage = {
    path: "/habits",
    title: HABITS_TITLE,
    description: HABITS_DESCRIPTION,
    type: "website",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "UpFler habit templates",
      description: HABITS_DESCRIPTION,
      url: absoluteUrl("/habits"),
      about: APP_SCHEMA,
    },
    body: wrap(
      `<h1>Habit templates</h1><p>${esc(HABITS_DESCRIPTION)}</p>` +
        `<p>${link("/login", "Join UpFler to start tracking a habit")}</p>`,
    ),
  };

  const blogList: PrerenderedPage = {
    path: "/blogs",
    title: BLOGS_TITLE,
    description: BLOGS_DESCRIPTION,
    type: "website",
    jsonLd: blogListJsonLd(posts),
    body: wrap(`<h1>UpFler Blog</h1><p>${esc(BLOGS_DESCRIPTION)}</p>${postLinks(posts)}`),
  };

  const articles = posts.map<PrerenderedPage>((post) => ({
    path: blogPostPath(post),
    title: post.seo.metaTitle,
    description: post.seo.metaDescription,
    type: "article",
    jsonLd: blogPostJsonLd(post),
    body: wrap(
      `<article><h1>${esc(post.title)}</h1>` +
        `<p>${esc(post.subtitle)}</p>` +
        `<p>By ${esc(post.author.name)} · <time datetime="${esc(post.publishedAt)}">${esc(post.publishedAt)}</time> · ${post.readingTimeMinutes} min read</p>` +
        `<p>${esc(post.excerpt)}</p>` +
        `<ul>${headings(post.content).map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` +
        `</article><h2>More articles</h2>${postLinks(posts.filter((p) => p.slug !== post.slug))}`,
    ),
  }));

  return [home, habits, blogList, ...articles, ...LEGAL_DOC_LIST.map(legalPage)];
}

function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`upfler-seo: index.html is missing ${pattern}`);
  return html.replace(pattern, () => replacement);
}

function metaPattern(key: "name" | "property", value: string): RegExp {
  return new RegExp(`<meta ${key}="${value}" content="[^"]*" />`);
}

export function renderPage(shell: string, page: PrerenderedPage): string {
  const url = absoluteUrl(page.path);
  const title = esc(page.title);
  const description = esc(page.description);
  const meta: [("name" | "property"), string, string][] = [
    ["name", "description", description],
    ["property", "og:type", page.type],
    ["property", "og:url", esc(url)],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:image", esc(DEFAULT_IMAGE)],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ];
  let html = replaceOnce(shell, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  for (const [key, value, content] of meta) {
    html = replaceOnce(html, metaPattern(key, value), `<meta ${key}="${value}" content="${content}" />`);
  }
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${esc(url)}" />`,
  );
  const json = JSON.stringify(page.jsonLd).replace(/</g, "\\u003c");
  html = replaceOnce(
    html,
    /<\/head>/,
    `  <script type="application/ld+json" id="${JSON_LD_ID}">${json}</script>\n  </head>`,
  );
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${page.body}</div>`);
}

export function renderNotFound(shell: string): string {
  const title = esc(NOT_FOUND_TITLE);
  const description = esc(NOT_FOUND_DESCRIPTION);
  const meta: [("name" | "property"), string, string][] = [
    ["name", "description", description],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ];
  let html = replaceOnce(shell, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  for (const [key, value, content] of meta) {
    html = replaceOnce(html, metaPattern(key, value), `<meta ${key}="${value}" content="${content}" />`);
  }
  html = replaceOnce(html, /[ \t]*<link rel="canonical" href="[^"]*" \/>\n?/, "");
  html = replaceOnce(html, /[ \t]*<meta property="og:url" content="[^"]*" \/>\n?/, "");
  return replaceOnce(html, /<\/head>/, `  <meta name="robots" content="noindex" />\n  </head>`);
}

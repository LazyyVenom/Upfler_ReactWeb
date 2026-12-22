import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { BLOG_POSTS } from "../src/features/blogs/data/blogPosts";
import { llmsTxt, sitemapPages } from "./content";
import { NOT_FOUND_FILE } from "../src/shared/seo/site";
import { prerenderedPages, renderNotFound, renderPage } from "./prerender";

export const SHELL_FILE = "shell.html";

export function upflerSeo(): Plugin {
  let outDir = "";
  return {
    name: "upfler-seo",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap-pages.xml", source: sitemapPages(BLOG_POSTS) });
      this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsTxt(BLOG_POSTS) });
    },
    closeBundle: {
      order: "post",
      sequential: true,
      handler() {
        const indexFile = path.join(outDir, "index.html");
        if (!fs.existsSync(indexFile)) return;
        const shell = fs.readFileSync(indexFile, "utf8");
        fs.writeFileSync(path.join(outDir, SHELL_FILE), shell);
        fs.writeFileSync(path.join(outDir, NOT_FOUND_FILE), renderNotFound(shell));
        for (const page of prerenderedPages(BLOG_POSTS)) {
          const file = path.join(outDir, page.path, "index.html");
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, renderPage(shell, page));
        }
      },
    },
  };
}

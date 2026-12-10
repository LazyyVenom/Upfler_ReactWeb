import fs from "node:fs";
import path from "node:path";
import type { Plugin, Rollup } from "vite";
import { BLOG_POSTS } from "../src/features/blogs/data/blogPosts";
import { llmsTxt, sitemapPages } from "./content";
import { prerenderedPages, renderPage } from "./prerender";

export const SHELL_FILE = "shell.html";

const ROUTE_ENTRIES: Record<string, string> = {
  "/": "/src/pages/HomePage.tsx",
};

function routePreloads(bundle: Rollup.OutputBundle, base: string): Map<string, string[]> {
  const chunks = Object.values(bundle).filter((item): item is Rollup.OutputChunk => item.type === "chunk");
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const eager = new Set<string>();
  const collect = (fileName: string, into: Set<string>) => {
    if (into.has(fileName)) return;
    into.add(fileName);
    byName.get(fileName)?.imports.forEach((name) => collect(name, into));
  };
  chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => collect(chunk.fileName, eager));
  const result = new Map<string, string[]>();
  for (const [route, moduleId] of Object.entries(ROUTE_ENTRIES)) {
    const chunk = chunks.find((item) => item.facadeModuleId?.endsWith(moduleId));
    if (!chunk) continue;
    const files = new Set<string>();
    collect(chunk.fileName, files);
    result.set(
      route,
      [...files].filter((file) => !eager.has(file)).map((file) => `${base}${file}`),
    );
  }
  return result;
}

function withPreloads(html: string, files: string[] | undefined): string {
  if (!files?.length) return html;
  const links = files.map((file) => `    <link rel="modulepreload" crossorigin href="${file}">`).join("\n");
  return html.replace(/\n\s*<\/head>/, `\n${links}\n  </head>`);
}

export function upflerSeo(): Plugin {
  let outDir = "";
  let base = "/";
  let preloads = new Map<string, string[]>();
  return {
    name: "upfler-seo",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      base = config.base;
    },
    generateBundle(_, bundle) {
      preloads = routePreloads(bundle, base);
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
        for (const page of prerenderedPages(BLOG_POSTS)) {
          const file = path.join(outDir, page.path, "index.html");
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, withPreloads(renderPage(shell, page), preloads.get(page.path)));
        }
      },
    },
  };
}

import path from "node:path";
import type { Rollup } from "vite";

type ManualChunkMeta = Rollup.ManualChunkMeta;

const VENDOR_REACT = /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/;

const PUBLIC_ROUTES = new Set([
  "HomePage",
  "LoginPage",
  "GoogleCallbackPage",
  "HabitCatalogPage",
  "BlogListPage",
  "BlogPostPage",
  "LegalPage",
  "NotFoundPage",
]);

const PUBLIC_PATHS = /[\\/]src[\\/](layout[\\/](MarketingLayout|PublicPageLayout)|features[\\/](blogs|legal))[\\/]/;
const OVERLAY_PATHS = /[\\/]src[\\/]shared[\\/]components[\\/](Toast|UpdatePrompt|Failure[\\/]OfflineBanner)/;

const moduleName = (id: string) => path.basename(id).replace(/\.[jt]sx?$/, "");

export function chunkGroups(root: string) {
  const routeTable = path.resolve(root, "src/app/routePages.ts");
  let appRoutes: Set<string> | null = null;

  const isRoot = (id: string, meta: ManualChunkMeta) => {
    const info = meta.getModuleInfo(id);
    return Boolean(info && (info.isEntry || info.dynamicImporters.length > 0));
  };

  const rootsOf = (id: string, meta: ManualChunkMeta): Set<string> => {
    const roots = new Set<string>();
    const seen = new Set<string>([id]);
    const queue = [id];
    while (queue.length) {
      const current = queue.pop()!;
      const info = meta.getModuleInfo(current);
      if (!info) continue;
      if (info.isEntry) roots.add("entry");
      else if (isRoot(current, meta)) roots.add(current);
      for (const importer of info.importers) {
        if (seen.has(importer)) continue;
        seen.add(importer);
        queue.push(importer);
      }
    }
    return roots;
  };

  const groups = new Map<string, string | undefined>();
  const allowedDeps: Record<string, Set<string>> = {
    "public-core": new Set(["public-core", "index", "vendor-react"]),
    "common-auth": new Set(["common-auth", "public-core", "index", "vendor-react"]),
    common: new Set(["common", "common-auth", "public-core", "index", "vendor-react"]),
    app: new Set(["app", "common", "common-auth", "public-core", "index", "vendor-react"]),
  };

  const baseGroup = (id: string, meta: ManualChunkMeta): string | undefined => {
    if (VENDOR_REACT.test(id) || id.includes("commonjsHelpers")) return "vendor-react";
    if (!appRoutes) {
      const table = meta.getModuleInfo(routeTable);
      if (!table) return undefined;
      appRoutes = new Set(table.dynamicallyImportedIds.filter((route) => !PUBLIC_ROUTES.has(moduleName(route))));
    }
    const roots = rootsOf(id, meta);
    if (roots.has("entry")) return "index";
    let routes = 0;
    let publicRoots = 0;
    let landing = false;
    let login = false;
    for (const rootId of roots) {
      if (OVERLAY_PATHS.test(rootId)) return undefined;
      if (moduleName(rootId) === "HomePage") landing = true;
      if (moduleName(rootId) === "LoginPage") login = true;
      if (PUBLIC_PATHS.test(rootId) || (PUBLIC_ROUTES.has(moduleName(rootId)) && !appRoutes.has(rootId))) {
        publicRoots += 1;
      } else if (appRoutes.has(rootId)) {
        routes += 1;
      }
    }
    if (landing) return roots.size > 1 ? "public-core" : undefined;
    if (login) return roots.size > 1 ? "common-auth" : undefined;
    if (publicRoots > 0) return routes > 0 ? "common" : undefined;
    return routes >= 2 ? "app" : undefined;
  };

  const groupOf = (id: string, meta: ManualChunkMeta, visiting: Set<string>): string | undefined => {
    if (groups.has(id)) return groups.get(id);
    const base = baseGroup(id, meta);
    const allowed = base ? allowedDeps[base] : undefined;
    if (!allowed) {
      groups.set(id, base);
      return base;
    }
    if (visiting.has(id)) return base;
    visiting.add(id);
    const info = meta.getModuleInfo(id);
    const closed = (info?.importedIds ?? []).every((dep) => {
      const group = groupOf(dep, meta, visiting);
      return group !== undefined && allowed.has(group);
    });
    visiting.delete(id);
    const group = closed ? base : undefined;
    groups.set(id, group);
    return group;
  };

  return (id: string, meta: ManualChunkMeta): string | undefined => groupOf(id, meta, new Set());
}

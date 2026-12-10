export const CACHE_PREFIX = "upfler-precache-";
export const SHELL_URL = "/shell.html";
export const NAV_TIMEOUT_MS = 3000;

export type RequestKind = "navigate" | "asset" | null;

interface RequestInfo {
  url: string;
  method: string;
  mode: string;
}

export function cacheName(buildId: string): string {
  return `${CACHE_PREFIX}${buildId}`;
}

export function isStaleCache(name: string, current: string): boolean {
  return name.startsWith(CACHE_PREFIX) && name !== current;
}

export function isPassthroughPath(pathname: string): boolean {
  return (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/sw.js" ||
    pathname === "/version.json"
  );
}

export function classifyRequest(
  request: RequestInfo,
  origin: string,
  precache: ReadonlySet<string>,
): RequestKind {
  if (request.method !== "GET") return null;
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }
  if (url.origin !== origin || isPassthroughPath(url.pathname)) return null;
  if (request.mode === "navigate") {
    const last = url.pathname.split("/").pop() ?? "";
    return last.includes(".") ? null : "navigate";
  }
  if (url.search === "" && (precache.has(url.pathname) || isHashedAsset(url.pathname))) return "asset";
  return null;
}

export function isHashedAsset(path: string): boolean {
  return path.startsWith("/assets/");
}

export function shellMatchesBuild(html: string, entry: string): boolean {
  return entry.length > 0 && html.includes(`"${entry}"`);
}

export function settleWithin<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
    );
  });
}
